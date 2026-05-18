/** Default gap between whole-blood donations (days). India camp context often ~90; override with DONOR_REST_DAYS env in API. */
export const DEFAULT_WHOLE_BLOOD_REST_DAYS = 90;

function startOfLocalDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Best-effort parse for legacy free-text lastDonationDate fields. */
export function parseLastDonationDate(raw: string | null | undefined): Date | null {
  if (raw == null || typeof raw !== "string") return null;
  const t = raw.trim();
  if (!t) return null;
  const ymd = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) {
    const d = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    return Number.isNaN(d.getTime()) ? null : startOfLocalDay(d);
  }
  const d = new Date(t);
  if (!Number.isNaN(d.getTime())) return startOfLocalDay(d);
  return null;
}

export type DonorEligibilityFields = {
  intervalEligible: boolean;
  /** First calendar day they may donate again per rest rule; null if already eligible or unknown last date */
  coolingOffUntil: string | null;
  restDaysUsed: number;
  daysSinceLastDonation: number | null;
};

export function donorEligibilityFromRecord(
  lastDonationDate: string | null | undefined,
  restDays: number
): DonorEligibilityFields {
  const last = parseLastDonationDate(lastDonationDate);
  if (!last) {
    return {
      intervalEligible: true,
      coolingOffUntil: null,
      restDaysUsed: restDays,
      daysSinceLastDonation: null,
    };
  }

  const eligibleFrom = new Date(last);
  eligibleFrom.setDate(eligibleFrom.getDate() + restDays);

  const today = startOfLocalDay(new Date());
  const eligibleStart = startOfLocalDay(eligibleFrom);
  const intervalEligible = today.getTime() >= eligibleStart.getTime();

  const daysSinceLastDonation = Math.max(0, Math.floor((today.getTime() - last.getTime()) / 86_400_000));

  return {
    intervalEligible,
    coolingOffUntil: intervalEligible ? null : eligibleFrom.toISOString().slice(0, 10),
    restDaysUsed: restDays,
    daysSinceLastDonation,
  };
}

export function enrichDonorRow<D extends { lastDonationDate?: string | null }>(donor: D, restDays: number): D & DonorEligibilityFields {
  const e = donorEligibilityFromRecord(donor.lastDonationDate ?? null, restDays);
  return { ...donor, ...e };
}

/** First eligible date (YYYY-MM-DD) is strictly after today and on/before today+withinDays — proactive outreach window */
export function isFirstEligibleWithinSoonWindow(coolingOffUntil: string | null, withinDays: number): boolean {
  if (!coolingOffUntil) return false;
  const t = new Date(coolingOffUntil);
  if (Number.isNaN(t.getTime())) return false;
  const today = startOfLocalDay(new Date());
  const end = new Date(today);
  end.setDate(end.getDate() + withinDays);
  return t.getTime() > today.getTime() && t.getTime() <= end.getTime();
}
