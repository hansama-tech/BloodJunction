import { NextResponse } from "next/server";
import { db } from "../../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";

export async function DELETE(req: Request, { params }: { params: { id: string; expenseId: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id, expenseId } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const existing = await db.bloodBankExpense.findFirst({
      where: { id: expenseId as any, bloodBankId: id as any },
    });

    if (!existing) {
      return NextResponse.json({ success: false, message: "Expense not found" }, { status: 404 });
    }

    await db.bloodBankExpense.delete({
      where: { id: expenseId as any },
    });

    return NextResponse.json({ success: true, message: "Expense deleted successfully" });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to delete expense" }, { status: 500 });
  }
}
