/** Format stored on BloodRequest.bloodQuantity (e.g. "2 units"). */
export function formatBloodQuantityUnits(count: number): string {
  const n = Math.max(1, Math.floor(count));
  return n === 1 ? "1 unit" : `${n} units`;
}

/** Parse units from bloodQuantity text; returns null if not parseable (legacy free text / ml). */
export function parseUnitsFromBloodQuantity(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const s = String(raw).trim().toLowerCase();
  const lead = s.match(/^(\d+)\s*\+?\s*units?\b/);
  if (lead) {
    const n = parseInt(lead[1]!, 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  const anywhere = s.match(/\b(\d+)\s*units?\b/);
  if (anywhere) {
    const n = parseInt(anywhere[1]!, 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  if (/\b1\s*unit\b/.test(s)) return 1;
  return null;
}

export function getBloodRequestUnitProgress(quantity: string | null | undefined, issuedUnits: number) {
  const requestedUnits = parseUnitsFromBloodQuantity(quantity);
  return {
    requestedUnits,
    issuedUnits,
    remainingUnits: requestedUnits === null ? null : Math.max(0, requestedUnits - issuedUnits),
  };
}
