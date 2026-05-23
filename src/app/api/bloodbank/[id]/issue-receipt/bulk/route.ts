import { NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { fetchIssueReceiptsFull } from "@/lib/blood-issue-receipt-query";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id: bloodBankId } = params;
    const access = await canOperateBloodBank(user.id, bloodBankId);
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const ids = Array.isArray(body?.receiptIds)
      ? body.receiptIds.map((id: unknown) => String(id).trim()).filter(Boolean)
      : [];

    if (ids.length === 0) {
      return NextResponse.json({ success: false, message: "Select at least one receipt" }, { status: 400 });
    }
    if (ids.length > 200) {
      return NextResponse.json({ success: false, message: "Maximum 200 receipts per export" }, { status: 400 });
    }

    const data = await fetchIssueReceiptsFull(bloodBankId, ids);
    return NextResponse.json({ success: true, data, count: data.length });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to load receipts" }, { status: 500 });
  }
}
