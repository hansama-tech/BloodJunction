import { NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { createBloodIssueReceipt, ISSUE_ERROR_MESSAGES } from "@/lib/blood-issue";
import { listIssueReceipts } from "@/lib/blood-issue-receipt-query";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id: bloodBankId } = params;
    const access = await canOperateBloodBank(user.id, bloodBankId);
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const url = new URL(req.url);
    const fromStr = url.searchParams.get("from");
    const toStr = url.searchParams.get("to");
    let from: Date | undefined;
    let to: Date | undefined;
    if (fromStr) {
      from = new Date(fromStr);
      if (Number.isNaN(from.getTime())) from = undefined;
    }
    if (toStr) {
      to = new Date(toStr);
      if (!Number.isNaN(to.getTime())) {
        to.setHours(23, 59, 59, 999);
      } else to = undefined;
    }

    const q = url.searchParams.get("q")?.trim() || undefined;
    const data = await listIssueReceipts(bloodBankId, { from, to, q });
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, message: "Failed to list receipts" }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id: bloodBankId } = params;
    const access = await canOperateBloodBank(user.id, bloodBankId);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const unitIds = Array.isArray(body?.unitIds) ? body.unitIds : [];

    const data = await createBloodIssueReceipt({
      bloodBankId,
      userId: user.id,
      unitIds,
      bloodRequestId: body?.bloodRequestId ?? null,
      patientName: body?.patientName,
      doctorName: body?.doctorName,
      hospitalName: body?.hospitalName,
      collectorName: body?.collectorName,
      collectorMobile: body?.collectorMobile,
      testingCharges: body?.testingCharges,
    });

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    const msg = String(err?.message ?? "");
    if (ISSUE_ERROR_MESSAGES[msg]) {
      return NextResponse.json({ success: false, message: ISSUE_ERROR_MESSAGES[msg] }, { status: 400 });
    }
    if (["P2002", "P2025", "P2034"].includes(err?.code)) {
      return NextResponse.json({ success: false, message: "Stock or request changed. Refresh and try again." }, { status: 409 });
    }
    return NextResponse.json({ success: false, message: "Failed to create issue receipt" }, { status: 500 });
  }
}
