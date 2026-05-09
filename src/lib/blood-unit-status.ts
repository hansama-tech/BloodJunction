/** Allowed forward-only workflow for BloodUnit.status (clinical-style). */

export const BLOOD_UNIT_STATUSES_IN_ORDER = [
  "COLLECTED",
  "TESTING",
  "AVAILABLE",
  "ISSUED",
  "DISCARDED",
] as const;

export type BloodUnitLifecycleStatus = (typeof BLOOD_UNIT_STATUSES_IN_ORDER)[number];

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
