import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";

export async function PATCH(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        const { status } = await req.json();

        if (!id) {
            return NextResponse.json({ success: false, message: "ID is required" });
        }

        const updatedRequest = await db.bloodRequest.update({
            where: { id },
            data: { status },
        });

        return NextResponse.json({ success: true, updatedRequest });
    } catch (err) {
        return NextResponse.json({ success: false, message: "Failed to update request status" });
    }
}
