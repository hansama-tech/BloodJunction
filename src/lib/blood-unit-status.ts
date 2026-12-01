/** Allowed forward-only workflow for BloodUnit.status (clinical-style). */

export const BLOOD_UNIT_STATUSES_IN_ORDER = [
  "COLLECTED",
  "TESTING",
  "AVAILABLE",
  "ISSUED",
  "DISCARDED",
] as const;

export type BloodUnitLifecycleStatus = (typeof BLOOD_UNIT_STATUSES_IN_ORDER)[number];

export const UNIT_EXPIRY_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export const BLOOD_UNIT_RELEASE_ERRORS = {
  UNIT_TEST_NOT_PASSED: "Record a passed test result before making the unit available or issuing it.",
  UNIT_EXPIRY_REQUIRED: "Record the unit's expiry date before making it available or issuing it.",
  UNIT_EXPIRED: "An expired unit cannot be made available or issued.",
};

export function bloodUnitReleaseError(
  unit: { testStatus?: string | null; expiryDate?: Date | string | null },
  now = new Date()
): keyof typeof BLOOD_UNIT_RELEASE_ERRORS | null {
  if (unit.testStatus !== "PASSED") return "UNIT_TEST_NOT_PASSED";
  if (!unit.expiryDate) return "UNIT_EXPIRY_REQUIRED";
  const expiry = new Date(unit.expiryDate).getTime();
  if (!Number.isFinite(expiry)) return "UNIT_EXPIRY_REQUIRED";
  if (expiry <= now.getTime()) return "UNIT_EXPIRED";
  return null;
}

/** From current status → statuses that staff may move to next. */
export const ALLOWED_NEXT_BLOOD_UNIT_STATUSES: Record<BloodUnitLifecycleStatus, BloodUnitLifecycleStatus[]> = {
  /** New bag logged;-screening path or skip to ready / scrap */
  COLLECTED: ["TESTING", "AVAILABLE", "DISCARDED"],
  /** Lab QC; passes to stock or fail out */
  TESTING: ["AVAILABLE", "DISCARDED"],
  /** In issuing stock pool */
  AVAILABLE: ["ISSUED", "DISCARDED"],
  /** Delivered — terminal (cannot return to shelf in-app) */
  ISSUED: [],
  /** Scrap / QC fail / spoiled — terminal */
  DISCARDED: [],
};

export function isKnownBloodUnitStatus(s: string): s is BloodUnitLifecycleStatus {
  return Object.prototype.hasOwnProperty.call(ALLOWED_NEXT_BLOOD_UNIT_STATUSES, s);
}

export function allowedBloodUnitTransition(fromStatus: string, toStatus: string): boolean {
  if (fromStatus === toStatus) return true;
  if (!isKnownBloodUnitStatus(fromStatus)) return false;
  const next = ALLOWED_NEXT_BLOOD_UNIT_STATUSES[fromStatus];
  return next.includes(toStatus as BloodUnitLifecycleStatus);
}

export function bloodUnitTransitionBlockReason(fromStatus: string, toStatus: string): string | null {
  if (fromStatus === toStatus) return null;
  if (fromStatus === "ISSUED" && toStatus !== "ISSUED") {
    return 'Units marked "issued" cannot change status — contact admin for data corrections.';
  }
  if (fromStatus === "DISCARDED" && toStatus !== "DISCARDED") {
    return "Discarded units cannot be reopened.";
  }
  if (!allowedBloodUnitTransition(fromStatus, toStatus)) {
    return `Cannot move unit from ${fromStatus} to ${toStatus}. Use the workflow: Collected → Testing → Available → Issued; or Discard from earlier stages.`;
  }
  return null;
}
