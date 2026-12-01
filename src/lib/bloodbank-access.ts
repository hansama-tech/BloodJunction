import { db } from "../../db/connect";

/** Users allowed to be named on camps for this branch: registering user, org owner, org staff rows. */
export async function listCampAssignableStaff(bloodBankId: string): Promise<{ id: string; fullName: string; email: string }[]> {
  const bank = await db.bloodBank.findFirst({
    where: { id: bloodBankId },
    select: { organizationId: true, userId: true },
  });
  if (!bank) return [];
  const ids = new Set<string>();
  if (bank.userId) ids.add(String(bank.userId));
  if (bank.organizationId) {
    const org = await db.bloodBankOrganization.findFirst({
      where: { id: bank.organizationId as any },
      select: { ownerUserId: true },
    });
    if (org?.ownerUserId) ids.add(String(org.ownerUserId));
    const staffRows = await db.bloodBankStaff.findMany({
      where: { organizationId: bank.organizationId as any },
      select: { userId: true },
    });
    staffRows.forEach((r) => ids.add(String(r.userId)));
  }
  const idList = Array.from(ids);
  if (idList.length === 0) return [];
  return db.user.findMany({
    where: { id: { in: idList as any } },
    select: { id: true, fullName: true, email: true },
    orderBy: { fullName: "asc" },
  });
}

/** Validate camp assignee IDs against org/bank-affiliated staff; max 24. */
export async function normalizeCampAssignableUserIds(
  bloodBankId: string,
  raw: unknown
): Promise<{ ok: true; ids: string[] } | { ok: false; message: string }> {
  if (!Array.isArray(raw)) return { ok: false, message: "assignedStaffUserIds must be an array" };
  const ids = Array.from(new Set(raw.map((x) => String(x).trim()).filter(Boolean)));
  if (ids.length > 24) return { ok: false, message: "Too many assignees" };
  const allowed = new Set((await listCampAssignableStaff(bloodBankId)).map((u) => u.id));
  if (ids.some((uid) => !allowed.has(uid))) {
    return { ok: false, message: "Some assignees are not allowed for this branch" };
  }
  return { ok: true, ids };
}

export async function canOperateBloodBank(userId: string, bloodBankId: string, options?: { allowUnapproved: boolean }) {
  const bank = await db.bloodBank.findFirst({
    where: { id: bloodBankId },
    select: { userId: true, organizationId: true, state: true, district: true, status: true },
  });
  if (!bank) return { ok: false as const, bank: null, reason: "NOT_FOUND" as const };
  if (bank.status !== "APPROVED" && !options?.allowUnapproved) {
    return { ok: false as const, bank, reason: "FORBIDDEN" as const };
  }
  if (bank.userId === userId) return { ok: true as const, bank, role: "OWNER" as const };
  if (!bank.organizationId) return { ok: false as const, bank, reason: "FORBIDDEN" as const };

  const staff = await db.bloodBankStaff.findFirst({
    where: { organizationId: bank.organizationId as any, userId: userId as any },
    select: { role: true },
  });
  if (!staff) return { ok: false as const, bank, reason: "FORBIDDEN" as const };

  return { ok: true as const, bank, role: staff.role };
}

