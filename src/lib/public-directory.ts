export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const PUBLIC_SEARCH_LIMIT = 60;

export function normalizeBloodGroup(value: string | null | undefined): string {
  const normalized = value?.trim().toUpperCase() ?? "";
  return BLOOD_GROUPS.some((group) => group === normalized) ? normalized : "";
}

export function getRegionFilters(query: URLSearchParams) {
  const state = query.get("state")?.trim().slice(0, 120);
  const district = query.get("dist")?.trim().slice(0, 120);
  const city = query.get("city")?.trim().slice(0, 120);
  return {
    ...(state && { state: { equals: state, mode: "insensitive" as const } }),
    ...(district && { district: { equals: district, mode: "insensitive" as const } }),
    ...(city && { city: { equals: city, mode: "insensitive" as const } }),
  };
}

type RadiusSearch = { latitude: number; longitude: number; radius: number };
export function getRadiusSearch(query: URLSearchParams): RadiusSearch | null | false {
  const lat = query.get("lat");
  const lng = query.get("lng");
  const radius = query.get("radius");

  if (lat === null && lng === null && (radius === null || radius === "everywhere")) return null;
  if (!lat?.trim() || !lng?.trim() || !radius?.trim()) return false;

  const latitude = Number(lat);
  const longitude = Number(lng);
  const distance = Number(radius);
  if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180 ||
      !Number.isFinite(distance) || distance < 1 || distance > 100) return false;

  return { latitude, longitude, radius: distance };
}

function radians(degrees: number) { return degrees * Math.PI / 180; }

export function nearLocation<T extends { latitude: number | null; longitude: number | null }>(rows: T[], search: RadiusSearch): Array<T & { distance: number }> {
  const matches: Array<T & { distance: number }> = [];
  for (const row of rows) {
    if (row.latitude == null || row.longitude == null) continue;
    const a = Math.sin(radians(row.latitude - search.latitude) / 2) ** 2
      + Math.cos(radians(search.latitude)) * Math.cos(radians(row.latitude))
      * Math.sin(radians(row.longitude - search.longitude) / 2) ** 2;
    const distance = 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
    if (distance <= search.radius) matches.push({ ...row, distance });
  }
  return matches.sort((a, b) => a.distance - b.distance);
}

export function latitudeRange(search: RadiusSearch) {
  const delta = search.radius / 110;
  return { gte: search.latitude - delta, lte: search.latitude + delta };
}

export function phoneLink(phone?: string | null): string | undefined {
  const number = phone?.trim().replace(/[^\d+]/g, "");
  return number && /^\+?\d{5,18}$/.test(number) ? "tel:" + number : undefined;
}

export function whatsAppShare(message: string) {
  return "https://wa.me/?text=" + encodeURIComponent(message);
}

export function publicWebsite(value?: string | null): string | undefined {
  if (!value?.trim()) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {}
}

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

export function indiaToday(): string {
  const date = new Intl.DateTimeFormat("en", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts();
  return ["year", "month", "day"].map((part) => date.find(({ type }) => type === part)?.value).join("-");
}
