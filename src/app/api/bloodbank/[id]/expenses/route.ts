import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const expenses = await db.bloodBankExpense.findMany({
      where: { bloodBankId: id as any },
      orderBy: { date: "desc" },
    });

    return NextResponse.json({ success: true, data: expenses });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to fetch expenses" }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const access = await canOperateBloodBank(user.id, id);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => null);
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const category = typeof body?.category === "string" ? body.category.trim() : "";
    const date = typeof body?.date === "string" ? body.date.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() || null : null;
    if (!title || !category || !date) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }
    const amount = typeof body.amount === "number" || typeof body.amount === "string" ? Number(body.amount) : NaN;
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ success: false, message: "Enter a valid expense amount greater than zero." }, { status: 400 });
    }
    const expenseDate = new Date(date);
    if (!Number.isFinite(expenseDate.getTime()) ||
        (/^\d{4}-\d{2}-\d{2}$/.test(date) && expenseDate.toISOString().slice(0, 10) !== date)) {
      return NextResponse.json({ success: false, message: "Enter a valid expense date." }, { status: 400 });
    }

    const created = await db.bloodBankExpense.create({
      data: {
        bloodBankId: id as any,
        title,
        category,
        amount,
        date: expenseDate,
        description,
      },
    });

    return NextResponse.json({ success: true, data: created });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to create expense" }, { status: 500 });
  }
}
