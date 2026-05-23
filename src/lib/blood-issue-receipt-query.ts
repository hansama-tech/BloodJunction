import { db } from "../../db/connect";

export const receiptFullInclude = {
  bloodBank: {
    select: {
      organization: true,
      address: true,
      city: true,
      district: true,
      state: true,
      pincode: true,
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
    orderBy: { bloodGroup: "asc" as const },
    select: {
      id: true,
      bloodGroup: true,
      barcode: true,
      collectedAt: true,
      donorName: true,
      issuedAt: true,
    },
  },
};

function receiptSearchOr(q: string) {
  const contains = { contains: q, mode: "insensitive" as const };
  return [
    { receiptNumber: contains },
    { patientName: contains },
    { doctorName: contains },
    { hospitalName: contains },
    { collectorName: contains },
    { issuedTo: contains },
  ];
}

export async function listIssueReceipts(
  bloodBankId: string,
  opts?: { from?: Date; to?: Date; q?: string; limit?: number }
) {
  const where: Record<string, unknown> = { bloodBankId: bloodBankId as any };
  if (opts?.from || opts?.to) {
    const issuedAt: Record<string, Date> = {};
    if (opts.from) issuedAt.gte = opts.from;
    if (opts.to) issuedAt.lte = opts.to;
    where.issuedAt = issuedAt;
  }
  const q = opts?.q?.trim();
  if (q) {
    where.OR = receiptSearchOr(q);
  }

  return db.bloodIssueReceipt.findMany({
    where: where as any,
    orderBy: { issuedAt: "desc" },
    take: opts?.limit ?? 500,
    select: {
      id: true,
      receiptNumber: true,
      patientName: true,
      doctorName: true,
      hospitalName: true,
      unitCount: true,
      issuedAt: true,
      collectorName: true,
    },
  });
}

export async function fetchIssueReceiptsFull(bloodBankId: string, ids: string[]) {
  if (ids.length === 0) return [];
  return db.bloodIssueReceipt.findMany({
    where: { bloodBankId: bloodBankId as any, id: { in: ids as any } },
    orderBy: { issuedAt: "asc" },
    include: receiptFullInclude,
  });
}
