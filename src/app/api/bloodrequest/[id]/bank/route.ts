import { NextResponse } from "next/server";
import { db } from "../../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";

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
      if (existing.stage !== "OPEN") {
        return NextResponse.json({ success: false, message: "Request is not open" }, { status: 409 });
      }

      const updated = await db.bloodRequest.update({
        where: { id },
        data: {
          stage: "CLAIMED",
          assignedBloodBankId: bloodBankId,
          assignedAt: new Date(),
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    if (action === "FULFILL") {
      if (existing.assignedBloodBankId !== bloodBankId) {
        return NextResponse.json({ success: false, message: "Request is not assigned to this blood bank" }, { status: 409 });
      }

      const updated = await db.bloodRequest.update({
        where: { id },
        data: {
          stage: "FULFILLED",
          fulfilledAt: new Date(),
          status: "APPROVED",
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    if (action === "CANCEL") {
      if (existing.assignedBloodBankId !== bloodBankId) {
        return NextResponse.json({ success: false, message: "Request is not assigned to this blood bank" }, { status: 409 });
      }
      const updated = await db.bloodRequest.update({
        where: { id },
        data: {
          stage: "OPEN",
          assignedBloodBankId: null,
          assignedAt: null,
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ success: false, message: "Failed to update request" }, { status: 500 });
  }
}

