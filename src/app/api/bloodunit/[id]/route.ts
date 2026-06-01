import { NextResponse } from "next/server";
import { db } from "../../../../../db/connect";
import { getAuthUserFromRequest } from "@/lib/server-auth";
import { canOperateBloodBank } from "@/lib/bloodbank-access";
import { bloodRequestIssuedToLabel } from "@/lib/blood-request-label";
import { allowedBloodUnitTransition, bloodUnitTransitionBlockReason } from "@/lib/blood-unit-status";
import { shouldSyncStockCounters, STOCK_KEY_BY_GROUP as stockKeyByGroup } from "@/lib/bloodbank-inventory";

function getDelta(prevStatus: string, nextStatus: string) {
  const wasAvailable = prevStatus === "AVAILABLE";
  const isAvailable = nextStatus === "AVAILABLE";
  if (wasAvailable === isAvailable) return 0;
  return isAvailable ? 1 : -1;
}

function normTerritory(s: string) {
  return (s || "").trim().toLowerCase().replace(/\s+/g, " ");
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
        where: { id },
        data: { donorId: donor.id as any, donorName },
      });
      return NextResponse.json({ success: true, data: linked });
    }

    const nextStatus = (body?.status ?? existing.status) as string;
    const nextTestStatus = (body?.testStatus ?? existing.testStatus) as string;
    const fromStatus = String(existing.status ?? "");

    if (fromStatus !== nextStatus && !allowedBloodUnitTransition(fromStatus, nextStatus)) {
      const reason =
        bloodUnitTransitionBlockReason(fromStatus, nextStatus) || "Invalid status transition";
      return NextResponse.json({ success: false, message: reason }, { status: 400 });
    }

    const becomingIssued = nextStatus === "ISSUED" && fromStatus !== "ISSUED";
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
      const bank = await tx.bloodBank.findFirst({
        where: { id: existing.bloodBankId as any },
        select: { state: true, district: true, inventoryMode: true },
      });
      if (!bank) throw new Error("BANK_NOT_FOUND");
      const syncStock = shouldSyncStockCounters(bank.inventoryMode);

      if (becomingIssued && bloodRequestId) {
        const bloodReq = await tx.bloodRequest.findFirst({ where: { id: bloodRequestId as any } });
        if (!bloodReq) {
          throw new Error("REQUEST_NOT_FOUND");
        }

        const stage = String(bloodReq.stage ?? "");
        const bankId = String(existing.bloodBankId);

        if (stage === "CLAIMED") {
          if (String(bloodReq.assignedBloodBankId ?? "") !== bankId) {
            throw new Error("REQUEST_NOT_YOURS");
          }
        } else if (stage === "OPEN") {
          const sameState = normTerritory(bloodReq.state) === normTerritory(bank.state);
          const sameDistrict = normTerritory(bloodReq.district) === normTerritory(bank.district);
          if (!sameState || !sameDistrict) {
            throw new Error("REQUEST_OUT_OF_AREA");
          }
          await tx.bloodRequest.update({
            where: { id: bloodRequestId as any },
            data: {
              stage: "CLAIMED",
              assignedBloodBankId: bankId as any,
              assignedAt: new Date(),
            },
          });
        } else if (stage === "FULFILLED") {
          throw new Error("REQUEST_ALREADY_FULFILLED");
        } else {
          throw new Error("REQUEST_NOT_OPEN");
        }

        issuedTo = bloodRequestIssuedToLabel(bloodReq);

        await tx.bloodRequest.update({
          where: { id: bloodRequestId as any },
          data: {
            stage: "FULFILLED",
            fulfilledAt: new Date(),
            status: "APPROVED",
            assignedBloodBankId: bankId as any,
          },
        });
      }

      const unit = await tx.bloodUnit.update({
        where: { id },
        data: {
          status: nextStatus as any,
          testStatus: nextTestStatus as any,
          testNotes: body?.testNotes ?? existing.testNotes ?? null,
          testedAt: body?.testedAt
            ? new Date(body.testedAt)
            : existing.testedAt ?? (nextTestStatus !== "PENDING" ? new Date() : null),
          expiryDate: body?.expiryDate ? new Date(body.expiryDate) : existing.expiryDate ?? null,
          issuedTo,
          bloodRequestId: becomingIssued ? bloodRequestId : existing.bloodRequestId,
          issuedAt: becomingIssued ? new Date() : existing.issuedAt ?? null,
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
    const map: Record<string, string> = {
      REQUEST_NOT_FOUND: "Blood request not found.",
      REQUEST_NOT_YOURS: "This request is claimed by another blood bank.",
      REQUEST_OUT_OF_AREA: "This open request is outside your branch area.",
      REQUEST_ALREADY_FULFILLED: "This request is already fulfilled.",
      REQUEST_NOT_OPEN: "This request cannot be linked (not open or claimed).",
      BANK_NOT_FOUND: "Blood bank not found.",
    };
    if (map[msg]) {
      return NextResponse.json({ success: false, message: map[msg] }, { status: 400 });
    }
    return NextResponse.json({ success: false, message: "Failed to update unit" }, { status: 500 });
  }
}
