import type { Prisma } from "@prisma/client";
import { getBloodRequestUnitProgress } from "@/lib/blood-request-quantity";
import { db } from "../../db/connect";
import { bloodRequestIssuedToLabel } from "@/lib/blood-request-label";
import { shouldSyncStockCounters, STOCK_KEY_BY_GROUP as stockKeyByGroup } from "@/lib/bloodbank-inventory";
import { bloodUnitReleaseError, BLOOD_UNIT_RELEASE_ERRORS } from "@/lib/blood-unit-status";

function normTerritory(s: string) {
  return (s || "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function buildIssuedToLine(parts: {
  patientName: string;
  doctorName?: string | null;
  hospitalName?: string | null;
}): string {
  const patient = String(parts.patientName ?? "").trim();
  const doctor = String(parts.doctorName ?? "").trim();
  const hospital = String(parts.hospitalName ?? "").trim();
  const bits = [patient];
  if (doctor) bits.push(`Dr. ${doctor.replace(/^dr\.?\s*/i, "")}`);
  if (hospital) bits.push(hospital);
  return bits.filter(Boolean).join(" — ") || patient || "Patient";
}

export type CreateIssueReceiptInput = {
  bloodBankId: string;
  userId: string;
  unitIds: string[];
  bloodRequestId?: string | null;
  patientName?: string;
  doctorName?: string | null;
  hospitalName?: string | null;
  collectorName?: string | null;
  collectorMobile?: string | null;
  testingCharges?: string | null;
};

export const ISSUE_ERROR_MESSAGES: Record<string, string> = {
  ...BLOOD_UNIT_RELEASE_ERRORS,
  REQUEST_NOT_FOUND: "Blood request not found.",
  REQUEST_NOT_YOURS: "This request is claimed by another blood bank.",
  REQUEST_OUT_OF_AREA: "This open request is outside your branch area.",
  REQUEST_ALREADY_FULFILLED: "This request is already fulfilled.",
  REQUEST_NOT_OPEN: "This request cannot be linked.",
  REQUEST_TOO_MANY_UNITS: "The selected bags exceed the units remaining on this request.",
  REQUEST_BLOOD_GROUP_MISMATCH: "Select bags that match the blood group on this request.",
  BANK_NOT_FOUND: "Blood bank not found.",
  NO_UNITS: "Select at least one available unit.",
  UNIT_NOT_FOUND: "One or more units were not found.",
  UNIT_NOT_AVAILABLE: "All units must be in AVAILABLE status.",
  PATIENT_REQUIRED: "Patient name is required (or select a blood request).",
};

export async function applyBloodRequestIssue(
  tx: Prisma.TransactionClient,
  bloodRequestId: string,
  bank: { id: string; state: string; district: string },
  units: ReadonlyArray<{ bloodGroup: string }>,
  issuedAt: Date
) {
  const request = await tx.bloodRequest.findUnique({ where: { id: bloodRequestId } });
  if (!request) throw new Error("REQUEST_NOT_FOUND");
  if (request.stage === "FULFILLED") throw new Error("REQUEST_ALREADY_FULFILLED");
  if (request.status !== "PENDING") throw new Error("REQUEST_NOT_OPEN");
  if (request.stage === "CLAIMED") {
    if (request.assignedBloodBankId !== bank.id) throw new Error("REQUEST_NOT_YOURS");
  } else if (request.stage === "OPEN") {
    if (normTerritory(request.state) !== normTerritory(bank.state) ||
        normTerritory(request.district) !== normTerritory(bank.district)) {
      throw new Error("REQUEST_OUT_OF_AREA");
    }
  } else {
    throw new Error("REQUEST_NOT_OPEN");
  }
  if (units.some((unit) => unit.bloodGroup !== request.bloodGroup)) {
    throw new Error("REQUEST_BLOOD_GROUP_MISMATCH");
  }

  const unitCount = units.length;
  const issuedUnits = await tx.bloodUnit.count({
    where: { bloodRequestId, status: "ISSUED" },
  });
  const { remainingUnits } = getBloodRequestUnitProgress(request.bloodQuantity, issuedUnits);
  if (remainingUnits !== null && unitCount > remainingUnits) throw new Error("REQUEST_TOO_MANY_UNITS");
  const complete = remainingUnits === unitCount;
  await tx.bloodRequest.update({
    where: { id: request.id, updatedAt: request.updatedAt, stage: request.stage, status: request.status },
    data: {
      stage: complete ? "FULFILLED" : "CLAIMED",
      status: complete ? "APPROVED" : "PENDING",
      fulfilledAt: complete ? issuedAt : null,
      assignedBloodBankId: bank.id,
      assignedAt: request.assignedAt ?? issuedAt,
    },
  });
  return request;
}

export async function createBloodIssueReceipt(input: CreateIssueReceiptInput) {
  const unitIds = Array.from(new Set(input.unitIds.map((id) => String(id).trim()).filter(Boolean)));
  if (unitIds.length === 0) throw new Error("NO_UNITS");

  // Re-read the stock and request in a fresh transaction after a concurrent write.
  for (let attempt = 1; ; attempt++) {
    try {
      return await createIssueReceiptTransaction(input, unitIds);
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      if (attempt >= 4 || (code !== "P2002" && code !== "P2034")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 25 * attempt + Math.random() * 25));
    }
  }
}

function createIssueReceiptTransaction(input: CreateIssueReceiptInput, unitIds: string[]) {
  const bankId = input.bloodBankId;
  const issuedAt = new Date();

  return db.$transaction(async (tx) => {
    const bank = await tx.bloodBank.findFirst({
      where: { id: bankId as any },
      select: {
        id: true,
        organization: true,
        state: true,
        district: true,
        city: true,
        address: true,
        mobileNo: true,
        inventoryMode: true,
      },
    });
    if (!bank) throw new Error("BANK_NOT_FOUND");
    const syncStock = shouldSyncStockCounters(bank.inventoryMode);

    const units = await tx.bloodUnit.findMany({
      where: { id: { in: unitIds as any }, bloodBankId: bankId as any },
    });
    if (units.length !== unitIds.length) throw new Error("UNIT_NOT_FOUND");
    if (units.some((u) => u.status !== "AVAILABLE")) throw new Error("UNIT_NOT_AVAILABLE");
    for (const unit of units) {
      const error = bloodUnitReleaseError(unit);
      if (error) throw new Error(error);
    }

    let bloodRequestId: string | null = input.bloodRequestId?.trim() || null;
    let patientName = String(input.patientName ?? "").trim();
    let doctorName = String(input.doctorName ?? "").trim() || null;
    let hospitalName = String(input.hospitalName ?? "").trim() || null;

    if (bloodRequestId) {
      const bloodReq = await applyBloodRequestIssue(tx, bloodRequestId, bank, units, issuedAt);
      patientName = bloodReq.patientName;
      doctorName = bloodReq.DoctorName || null;
      hospitalName = [bloodReq.hospitalAddress, bloodReq.city, bloodReq.district].filter(Boolean).join(", ");
    }

    if (!patientName) throw new Error("PATIENT_REQUIRED");

    const issuedTo = bloodRequestId
      ? bloodRequestIssuedToLabel({
          patientName,
          hospitalAddress: hospitalName,
          city: null,
          district: null,
        })
      : buildIssuedToLine({ patientName, doctorName, hospitalName });

    const receiptCount = await tx.bloodIssueReceipt.count({ where: { bloodBankId: bankId } });
    const prefix = `RCP-${issuedAt.getFullYear()}-`;
    let sequence = receiptCount + 1;
    let receiptNumber = `${prefix}${String(sequence).padStart(5, "0")}`;
    while (await tx.bloodIssueReceipt.findUnique({
      where: { bloodBankId_receiptNumber: { bloodBankId: bankId, receiptNumber } },
      select: { id: true },
    })) {
      sequence++;
      receiptNumber = `${prefix}${String(sequence).padStart(5, "0")}`;
    }
    const receipt = await tx.bloodIssueReceipt.create({
      data: {
        bloodBankId: bankId as any,
        receiptNumber,
        bloodRequestId: bloodRequestId as any,
        patientName,
        doctorName,
        hospitalName,
        issuedTo,
        unitCount: units.length,
        collectorName: input.collectorName?.trim() || null,
        collectorMobile: input.collectorMobile?.trim() || null,
        testingCharges: input.testingCharges?.trim() || null,
        issuedByUserId: input.userId,
        issuedAt,
      },
    });

    for (const unit of units) {
      const stockKey = stockKeyByGroup[unit.bloodGroup];
      await tx.bloodUnit.update({
        where: { id: unit.id, status: "AVAILABLE" },
        data: {
          status: "ISSUED",
          issuedTo,
          bloodRequestId: bloodRequestId as any,
          bloodIssueReceiptId: receipt.id,
          issuedAt,
          updatedByUserId: input.userId,
        },
      });
      if (stockKey && syncStock) {
        await tx.bloodBank.update({
          where: { id: bankId as any },
          data: {
            [stockKey]: { increment: -1 },
            lastStockUpdate: new Date(),
          } as any,
        });
      }
    }

    const full = await tx.bloodIssueReceipt.findFirst({
      where: { id: receipt.id },
      include: {
        bloodBank: {
          select: {
            organization: true,
            address: true,
            city: true,
            district: true,
            state: true,
            mobileNo: true,
            altMobileNo: true,
          },
        },
        bloodRequest: {
          select: {
            patientName: true,
            DoctorName: true,
            hospitalAddress: true,
            bloodGroup: true,
            mobileNo: true,
          },
        },
        units: {
          orderBy: { bloodGroup: "asc" },
          select: {
            id: true,
            bloodGroup: true,
            barcode: true,
            collectedAt: true,
            donorName: true,
          },
        },
      },
    });

    return full;
  });
}
