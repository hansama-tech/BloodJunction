import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";

export async function PATCH(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const user = getAuthUserFromRequest(req);
        if (!user) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }

        const { id } = params;
        const access = await canOperateBloodBank(user.id, id);
        if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
        if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

        const before = await db.bloodBank.findFirst({
            where: { id },
            select: {
                stockAplus: true, stockAminus: true,
                stockBplus: true, stockBminus: true,
                stockABplus: true, stockABminus: true,
                stockOplus: true, stockOminus: true,
            },
        });

        const body = await req.json();

        // Ensure we only update allowed stock fields
        const allowedFields = [
            "stockAplus", "stockAminus",
            "stockBplus", "stockBminus",
            "stockABplus", "stockABminus",
            "stockOplus", "stockOminus"
        ];

        const updateData: any = {};
        allowedFields.forEach(field => {
            if (body[field] !== undefined) {
                updateData[field] = parseInt(body[field]);
            }
        });

        const updatedBank = await db.bloodBank.update({
            where: { id },
            data: {
                ...updateData,
                lastStockUpdate: new Date(),
            },
        });

        const changes = Object.keys(updateData).reduce((acc: any, key) => {
            acc[key] = { from: (before as any)?.[key] ?? null, to: (updatedBank as any)?.[key] ?? null };
            return acc;
        }, {});

        if (Object.keys(changes).length > 0) {
            await db.bloodBankInventoryLog.create({
                data: {
                    bloodBankId: id as any,
                    updatedByUserId: user.id,
                    changes,
                },
            });
        }

        return NextResponse.json({ success: true, data: updatedBank });
    } catch (err) {
        return NextResponse.json({ success: false, message: "Failed to update inventory" });
    }
}
