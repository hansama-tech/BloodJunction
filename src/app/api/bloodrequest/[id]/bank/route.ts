import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { getBloodRequestUnitProgress } from "@/lib/blood-request-quantity";

type Action = "CLAIM" | "FULFILL" | "CANCEL";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = getAuthUserFromRequest(req);
    if (!user) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const { id } = params;
    const { action, bloodBankId } = (await req.json()) as { action: Action; bloodBankId: string };

    if (!action || !bloodBankId) {
      return NextResponse.json({ success: false, message: "action and bloodBankId are required" }, { status: 400 });
    }

    const access = await canOperateBloodBank(user.id, bloodBankId);
    if (!access.bank) return NextResponse.json({ success: false, message: "Blood bank not found" }, { status: 404 });
    if (!access.ok) return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const existing = await db.bloodRequest.findFirst({ where: { id } });
    if (!existing) return NextResponse.json({ success: false, message: "Request not found" }, { status: 404 });

    if (action === "CLAIM") {
      if (existing.stage !== "OPEN" || existing.status !== "PENDING") {
        return NextResponse.json({ success: false, message: "Request is not open" }, { status: 409 });
      }
      const territory = (value: string) => value.trim().toLowerCase().replace(/\s+/g, " ");
      if (territory(existing.state) !== territory(access.bank.state) || territory(existing.district) !== territory(access.bank.district)) {
        return NextResponse.json({ success: false, message: "This request is outside your branch area" }, { status: 403 });
      }

      const updated = await db.bloodRequest.update({
        where: { id, updatedAt: existing.updatedAt, stage: "OPEN", status: "PENDING" },
        data: {
          stage: "CLAIMED",
          assignedBloodBankId: bloodBankId,
          assignedAt: new Date(),
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    if (action === "FULFILL" || action === "CANCEL") {
      if (existing.assignedBloodBankId !== bloodBankId || existing.stage !== "CLAIMED" || existing.status !== "PENDING") {
        return NextResponse.json({ success: false, message: "Request is not assigned to this blood bank" }, { status: 409 });
      }
      const result = await db.$transaction(async (tx) => {
        const issuedUnits = await tx.bloodUnit.count({ where: { bloodRequestId: id, status: "ISSUED" } });
        if (action === "FULFILL") {
          const { remainingUnits } = getBloodRequestUnitProgress(existing.bloodQuantity, issuedUnits);
          if (remainingUnits !== null && remainingUnits > 0) {
            return { error: "Issue the remaining units before closing this request" };
          }
        } else if (issuedUnits > 0) {
          return { error: "This request already has issued units and must stay with this branch" };
        }
        const data = await tx.bloodRequest.update({
          where: { id, updatedAt: existing.updatedAt, stage: "CLAIMED", status: "PENDING", assignedBloodBankId: bloodBankId },
          data: action === "FULFILL" ? {
            stage: "FULFILLED",
            fulfilledAt: new Date(),
            status: "APPROVED",
          } : {
            stage: "OPEN",
            assignedBloodBankId: null,
            assignedAt: null,
          },
        });
        return { data };
      });
      if (result.error) {
        return NextResponse.json({ success: false, message: result.error }, { status: 409 });
      }
      return NextResponse.json({ success: true, data: result.data });
    }

    return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 });
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && (err.code === "P2025" || err.code === "P2034")) {
      return NextResponse.json({ success: false, message: "Request changed. Refresh and try again." }, { status: 409 });
    }
    return NextResponse.json({ success: false, message: "Failed to update request" }, { status: 500 });
  }
}

