/** Display label when a blood unit is issued against a request or entered manually. */
export function bloodRequestIssuedToLabel(r: {
  patientName: string;
  hospitalAddress?: string | null;
  city?: string | null;
  district?: string | null;
}): string {
  const name = String(r.patientName ?? "").trim();
  const loc = [r.hospitalAddress, r.city, r.district]
    .map((x) => String(x ?? "").trim())
    .filter(Boolean);
  if (!name) return loc.join(", ") || "Patient";
  return loc.length ? `${name} — ${loc.join(", ")}` : name;
}
