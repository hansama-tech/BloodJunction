/** Great-circle distance in km between two WGS84 points (Haversine). */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function roundKm(km: number): number {
  return Math.round(km * 10) / 10;
}

/** Parse ?radiusKm= from query string; clamps to [min, max]; invalid → undefined */
export function parseRadiusKmQuery(
  raw: string | null,
  opts?: { min?: number; max?: number }
): number | undefined {
  if (raw == null || raw === "") return undefined;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  const min = opts?.min ?? 1;
  const max = opts?.max ?? 250;
  return Math.min(max, Math.max(min, n));
}
