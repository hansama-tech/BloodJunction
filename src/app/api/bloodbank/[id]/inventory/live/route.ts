import { NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { countAvailableStockByGroup, normalizeInventoryMode } from "@/lib/bloodbank-inventory";
import { db } from "../../../../../../../db/connect";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const bank = await db.bloodBank.findFirst({
      where: { id },
      select: { inventoryMode: true },
    });
    if (!bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });

    const counts = await countAvailableStockByGroup(id);
    const availableTotal = Object.values(counts).reduce((s, n) => s + n, 0);

    return NextResponse.json({
      success: true,
      data: counts,
      meta: {
        inventoryMode: normalizeInventoryMode(bank.inventoryMode),
        availableTotal,
        source: "blood_units_available" as const,
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to load live stock" }, { status: 500 });
  }
}
