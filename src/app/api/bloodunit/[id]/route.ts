import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { applyBloodRequestIssue, ISSUE_ERROR_MESSAGES } from "@/lib/blood-issue";
import { bloodRequestIssuedToLabel } from "@/lib/blood-request-label";
import { allowedBloodUnitTransition, bloodUnitTransitionBlockReason, bloodUnitReleaseError } from "@/lib/blood-unit-status";
import { shouldSyncStockCounters, STOCK_KEY_BY_GROUP as stockKeyByGroup } from "@/lib/bloodbank-inventory";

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

    if (body?.linkDonorOnly === true) {
      const fromStatus = String(existing.status ?? "");
      if (fromStatus === "ISSUED" || fromStatus === "DISCARDED") {
        return NextResponse.json(
          { success: false, message: "Cannot change donor on issued or discarded units." },
          { status: 400 }
        );
      }
      const donorId = typeof body?.donorId === "string" ? body.donorId.trim() : "";
      if (!donorId) {
        return NextResponse.json({ success: false, message: "Donor is required." }, { status: 400 });
      }
      const donor = await db.bloodDonors.findFirst({
        where: { id: donorId as any },
        select: { id: true, fullName: true, state: true },
      });
      if (!donor) {
        return NextResponse.json({ success: false, message: "Donor not found." }, { status: 400 });
      }
      const bank = await db.bloodBank.findFirst({
        where: { id: existing.bloodBankId as any },
        select: { state: true },
      });
      const bankState = (bank?.state || "").trim().toLowerCase();
      const donorState = (donor.state || "").trim().toLowerCase();
      if (bankState && donorState && bankState !== donorState) {
        return NextResponse.json(
          { success: false, message: "Donor must be in the same state as this blood bank branch." },
          { status: 400 }
        );
      }
      const donorName =
        typeof body?.donorName === "string" && body.donorName.trim()
          ? body.donorName.trim()
          : donor.fullName;
      const linked = await db.bloodUnit.update({
        where: { id, updatedAt: existing.updatedAt },
        data: { donorId: donor.id as any, donorName, updatedByUserId: user.id },
      });
      return NextResponse.json({ success: true, data: linked });
    }

    const nextStatus = (body?.status ?? existing.status) as string;
    const nextTestStatus = body?.testStatus ?? existing.testStatus;
    if (!["PENDING", "PASSED", "FAILED"].includes(nextTestStatus)) {
      return NextResponse.json({ success: false, message: "Invalid test result." }, { status: 400 });
    }
    const expiryDate = body?.expiryDate ? new Date(body.expiryDate) : existing.expiryDate;
    if (expiryDate && !Number.isFinite(expiryDate.getTime())) {
      return NextResponse.json({ success: false, message: "Invalid expiry date." }, { status: 400 });
    }
    const fromStatus = String(existing.status ?? "");

    if (fromStatus !== nextStatus && !allowedBloodUnitTransition(fromStatus, nextStatus)) {
      const reason =
        bloodUnitTransitionBlockReason(fromStatus, nextStatus) || "Invalid status transition";
      return NextResponse.json({ success: false, message: reason }, { status: 400 });
    }

    const becomingIssued = nextStatus === "ISSUED" && fromStatus !== "ISSUED";
    if (becomingIssued && (body?.testStatus != null || body?.expiryDate != null)) {
      return NextResponse.json({ success: false, message: "Save test results and expiry before issuing the unit." }, { status: 400 });
    }
    let issuedTo: string | null =
      body?.issuedTo != null ? String(body.issuedTo).trim() || null : (existing.issuedTo as string | null);
    let bloodRequestId: string | null =
      body?.bloodRequestId != null && String(body.bloodRequestId).trim() !== ""
        ? String(body.bloodRequestId).trim()
        : (existing.bloodRequestId as string | null);

    if (becomingIssued) {
      const manual = body?.issuedTo != null ? String(body.issuedTo).trim() : "";
      const reqId = body?.bloodRequestId != null ? String(body.bloodRequestId).trim() : "";

      if (!reqId && !manual) {
        return NextResponse.json(
          {
            success: false,
            message: "Select a blood request or enter patient / hospital name before issuing.",
          },
          { status: 400 }
        );
      }

      if (reqId) {
        bloodRequestId = reqId;
      } else {
        bloodRequestId = null;
        issuedTo = manual;
      }
    }

    const delta = getDelta(existing.status as any, nextStatus);
    const stockKey = stockKeyByGroup[existing.bloodGroup];

    const updated = await db.$transaction(async (tx) => {
      if ((nextStatus === "AVAILABLE" && fromStatus !== nextStatus) || becomingIssued) {
        const error = bloodUnitReleaseError({ testStatus: nextTestStatus, expiryDate });
        if (error) throw new Error(error);
      }
      const bank = await tx.bloodBank.findFirst({
        where: { id: existing.bloodBankId as any },
        select: { id: true, state: true, district: true, inventoryMode: true },
      });
      if (!bank) throw new Error("BANK_NOT_FOUND");
      const syncStock = shouldSyncStockCounters(bank.inventoryMode);

      const issuedAt = new Date();
      if (becomingIssued && bloodRequestId) {
        const request = await applyBloodRequestIssue(tx, bloodRequestId, bank, [existing], issuedAt);
        issuedTo = bloodRequestIssuedToLabel(request);
      }

      const unit = await tx.bloodUnit.update({
        where: { id, updatedAt: existing.updatedAt },
        data: {
          status: nextStatus as any,
          testStatus: nextTestStatus as any,
          testNotes: body?.testNotes ?? existing.testNotes ?? null,
          testedAt: body?.testedAt
            ? new Date(body.testedAt)
            : existing.testedAt ?? (nextTestStatus !== "PENDING" ? new Date() : null),
          expiryDate,
          issuedTo,
          bloodRequestId: becomingIssued ? bloodRequestId : existing.bloodRequestId,
          issuedAt: becomingIssued ? issuedAt : existing.issuedAt ?? null,
          updatedByUserId: user.id,
        },
        include: {
          bloodRequest: {
            select: {
              id: true,
              patientName: true,
              hospitalAddress: true,
              city: true,
              bloodGroup: true,
              stage: true,
            },
          },
        },
      });

      if (delta !== 0 && stockKey && syncStock) {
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
  } catch (err: any) {
    const msg = String(err?.message ?? "");
    const map = ISSUE_ERROR_MESSAGES;
    if (map[msg]) {
      return NextResponse.json({ success: false, message: map[msg] }, { status: 400 });
    }
    if (err?.code === "P2025" || err?.code === "P2034") {
      return NextResponse.json({ success: false, message: "The unit changed. Refresh it and try again." }, { status: 409 });
    }
    return NextResponse.json({ success: false, message: "Failed to update unit" }, { status: 500 });
  }
}
