import { db } from "../../db/connect";
import { bloodRequestIssuedToLabel } from "@/lib/blood-request-label";
import { shouldSyncStockCounters, STOCK_KEY_BY_GROUP as stockKeyByGroup } from "@/lib/bloodbank-inventory";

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

export async function nextReceiptNumber(bloodBankId: string): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `RCP-${year}-`;
  const count = await db.bloodIssueReceipt.count({
    where: { bloodBankId: bloodBankId as any },
  });
  return `${prefix}${String(count + 1).padStart(5, "0")}`;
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
  REQUEST_NOT_FOUND: "Blood request not found.",
  REQUEST_NOT_YOURS: "This request is claimed by another blood bank.",
  REQUEST_OUT_OF_AREA: "This open request is outside your branch area.",
  REQUEST_ALREADY_FULFILLED: "This request is already fulfilled.",
  REQUEST_NOT_OPEN: "This request cannot be linked.",
  BANK_NOT_FOUND: "Blood bank not found.",
  NO_UNITS: "Select at least one available unit.",
  UNIT_NOT_FOUND: "One or more units were not found.",
  UNIT_NOT_AVAILABLE: "All units must be in AVAILABLE status.",
  PATIENT_REQUIRED: "Patient name is required (or select a blood request).",
};

async function fulfillBloodRequest(
  tx: Parameters<Parameters<typeof db.$transaction>[0]>[0],
  bloodRequestId: string,
  bankId: string
) {
  const bloodReq = await tx.bloodRequest.findFirst({ where: { id: bloodRequestId as any } });
  if (!bloodReq) throw new Error("REQUEST_NOT_FOUND");

  const stage = String(bloodReq.stage ?? "");

  if (stage === "CLAIMED") {
    if (String(bloodReq.assignedBloodBankId ?? "") !== bankId) {
      throw new Error("REQUEST_NOT_YOURS");
    }
  } else if (stage === "OPEN") {
    const bank = await tx.bloodBank.findFirst({
      where: { id: bankId as any },
      select: { state: true, district: true },
    });
    if (!bank) throw new Error("BANK_NOT_FOUND");
    const sameState = normTerritory(bloodReq.state) === normTerritory(bank.state);
    const sameDistrict = normTerritory(bloodReq.district) === normTerritory(bank.district);
    if (!sameState || !sameDistrict) throw new Error("REQUEST_OUT_OF_AREA");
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

  await tx.bloodRequest.update({
    where: { id: bloodRequestId as any },
    data: {
      stage: "FULFILLED",
      fulfilledAt: new Date(),
      status: "APPROVED",
      assignedBloodBankId: bankId as any,
    },
  });

  return bloodReq;
}

export async function createBloodIssueReceipt(input: CreateIssueReceiptInput) {
  const unitIds = Array.from(new Set(input.unitIds.map((id) => String(id).trim()).filter(Boolean)));
  if (unitIds.length === 0) throw new Error("NO_UNITS");

  const bankId = input.bloodBankId;
  const receiptNumber = await nextReceiptNumber(bankId);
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

    let bloodRequestId: string | null = input.bloodRequestId?.trim() || null;
    let patientName = String(input.patientName ?? "").trim();
    let doctorName = String(input.doctorName ?? "").trim() || null;
    let hospitalName = String(input.hospitalName ?? "").trim() || null;

    if (bloodRequestId) {
      const bloodReq = await fulfillBloodRequest(tx, bloodRequestId, bankId);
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
        where: { id: unit.id },
        data: {
          status: "ISSUED",
          issuedTo,
          bloodRequestId: bloodRequestId as any,
          bloodIssueReceiptId: receipt.id,
          issuedAt,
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
