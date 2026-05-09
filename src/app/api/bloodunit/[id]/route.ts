import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { allowedBloodUnitTransition, bloodUnitTransitionBlockReason } from "@/lib/blood-unit-status";

const stockKeyByGroup: Record<string, string> = {
  "A+": "stockAplus",
  "A-": "stockAminus",
  "B+": "stockBplus",
  "B-": "stockBminus",
  "AB+": "stockABplus",
  "AB-": "stockABminus",
  "O+": "stockOplus",
  "O-": "stockOminus",
};

function getDelta(prevStatus: string, nextStatus: string) {
  const wasAvailable = prevStatus === "AVAILABLE";
  const isAvailable = nextStatus === "AVAILABLE";
  if (wasAvailable === isAvailable) return 0;
  return isAvailable ? 1 : -1;
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const existing = await db.bloodUnit.findFirst({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, message: "Unit not found" }, { status: 404 });

    const access = await canOperateBloodBank(user.id, existing.bloodBankId as string);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const nextStatus = (body?.status ?? existing.status) as string;
    const nextTestStatus = (body?.testStatus ?? existing.testStatus) as string;

    const fromStatus = String(existing.status ?? "");
    if (fromStatus !== nextStatus && !allowedBloodUnitTransition(fromStatus, nextStatus)) {
      const reason =
        bloodUnitTransitionBlockReason(fromStatus, nextStatus) || "Invalid status transition";
      return NextResponse.json({ success: false, message: reason }, { status: 400 });
    }

    const delta = getDelta(existing.status as any, nextStatus);
    const stockKey = stockKeyByGroup[existing.bloodGroup];

    const updated = await db.$transaction(async (tx) => {
      const unit = await tx.bloodUnit.update({
        where: { id },
        data: {
          status: nextStatus as any,
          testStatus: nextTestStatus as any,
          testNotes: body?.testNotes ?? existing.testNotes ?? null,
          testedAt: body?.testedAt ? new Date(body.testedAt) : existing.testedAt ?? (nextTestStatus !== "PENDING" ? new Date() : null),
          expiryDate: body?.expiryDate ? new Date(body.expiryDate) : existing.expiryDate ?? null,
          issuedTo: body?.issuedTo ?? existing.issuedTo ?? null,
          issuedAt: nextStatus === "ISSUED" ? new Date() : existing.issuedAt ?? null,
        },
      });

      if (delta !== 0 && stockKey) {
        // Increment/decrement the bank's stock counter
        await tx.bloodBank.update({
          where: { id: existing.bloodBankId as any },
          data: {
            [stockKey]: { increment: delta },
            lastStockUpdate: new Date(),
          } as any,
        });
      }

      return unit;
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to update unit" }, { status: 500 });
  }
}

