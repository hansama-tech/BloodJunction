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

    const body = await req.json();
    const { title, category, amount, date, description } = body;

    if (!title || !category || amount === undefined || !date) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }

    const created = await db.bloodBankExpense.create({
      data: {
        bloodBankId: id as any,
        title,
        category,
        amount: parseFloat(amount),
        date: new Date(date),
        description: description || null,
      },
    });

    return NextResponse.json({ success: true, data: created });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to create expense" }, { status: 500 });
  }
}
