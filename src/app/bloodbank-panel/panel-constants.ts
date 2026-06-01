import type { BloodUnitUiStatus, WalkinGeo } from "./panel-types";

export function walkinGeoSeedFromBank(b: any): WalkinGeo {
  const city = String(b?.city ?? "").trim();
  return {
    state: String(b?.state ?? "").trim(),
    district: String(b?.district ?? "").trim(),
    city,
    pincode: String(b?.pincode ?? "").trim(),
    village: "",
    fullAddress: String(
      b?.fullAddress ??
        (`${b?.address ?? ""}, ${city}`.trim() || `${b?.organization ?? ""} ${city}`.trim())
    ).trim(),
    latitude: typeof b?.latitude === "number" ? b.latitude : null,
    longitude: typeof b?.longitude === "number" ? b.longitude : null,
  };
}

/** `datetime-local` value from an ISO-ish server string */
export function isoToDatetimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Venue line saved on camp: map search address + optional landmark (village field). */
export function campVenueAddressLine(loc: WalkinGeo): string {
  const core = loc.fullAddress.trim();
  const v = loc.village.trim();
  if (core && v) return `${core}, ${v}`;
  return core || v;
}

export const RADIUS_OPTIONS: { label: string; value: string }[] = [
  { label: "District (no km filter)", value: "" },
  { label: "Within 10 km", value: "10" },
  { label: "Within 25 km", value: "25" },
  { label: "Within 50 km", value: "50" },
  { label: "Within 100 km", value: "100" },
];

export const UNIT_DONOR_POOL: { label: string; value: "all" | "ready" | "soon" }[] = [
  { label: "All matches", value: "all" },
  { label: "Ready now", value: "ready" },
  { label: "Eligible soon (call ahead)", value: "soon" },
];

const UNIT_CARD_THEME: Record<
  BloodUnitUiStatus,
  { card: string; statusBadge: string; stripe: boolean; ribbon: string }
> = {
  COLLECTED: {
    card: "border-amber-200 bg-amber-50/60",
    statusBadge: "bg-amber-100 text-amber-950 border-amber-300",
    stripe: false,
    ribbon: "Collected",
  },
  TESTING: {
    card: "border-violet-200 bg-violet-50/55",
    statusBadge: "bg-violet-100 text-violet-900 border-violet-300",
    stripe: false,
    ribbon: "QC / lab",
  },
  AVAILABLE: {
    card: "border-emerald-200 bg-emerald-50/50",
    statusBadge: "bg-emerald-100 text-emerald-900 border-emerald-300",
    stripe: false,
    ribbon: "In stock",
  },
  ISSUED: {
    card: "border-sky-200 bg-sky-50/45",
    statusBadge: "bg-sky-100 text-sky-900 border-sky-300",
    stripe: false,
    ribbon: "Issued",
  },
  DISCARDED: {
    card: "border-slate-300 bg-slate-100/85 opacity-[0.93]",
    statusBadge: "bg-slate-300/95 text-slate-900 border-slate-400",
    stripe: true,
    ribbon: "Discarded",
  },
};

export function unitCardTheme(status: string) {
  if (status === "COLLECTED" || status === "TESTING" || status === "AVAILABLE" || status === "ISSUED" || status === "DISCARDED") {
    return UNIT_CARD_THEME[status];
  }
  return {
    card: "border-gray-200 bg-gray-50/50",
    statusBadge: "bg-gray-100 text-gray-800 border-gray-300",
    stripe: false,
    ribbon: String(status || "Unknown"),
  };
}
