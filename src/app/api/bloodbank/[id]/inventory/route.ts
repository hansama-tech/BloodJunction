import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";

export async function PATCH(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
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

        return NextResponse.json({ success: true, data: updatedBank });
    } catch (err) {
        console.log("Inventory Update Error:", err);
        return NextResponse.json({ success: false, message: "Failed to update inventory" });
    }
}
