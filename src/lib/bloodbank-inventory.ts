import { db } from "../../db/connect";

export type BloodBankInventoryMode = "MANUAL" | "UNITS";

export const STOCK_KEY_BY_GROUP: Record<string, string> = {
  "A+": "stockAplus",
  "A-": "stockAminus",
  "B+": "stockBplus",
  "B-": "stockBminus",
  "AB+": "stockABplus",
  "AB-": "stockABminus",
  "O+": "stockOplus",
  "O-": "stockOminus",
};

export const STOCK_FIELD_KEYS = Object.values(STOCK_KEY_BY_GROUP);

export function normalizeInventoryMode(raw: unknown): BloodBankInventoryMode {
  return String(raw ?? "").toUpperCase() === "UNITS" ? "UNITS" : "MANUAL";
}

export function shouldSyncStockCounters(mode: unknown): boolean {
  return normalizeInventoryMode(mode) === "MANUAL";
}

export function emptyStockCounts(): Record<string, number> {
  return STOCK_FIELD_KEYS.reduce(
    (acc, key) => {
      acc[key] = 0;
      return acc;
    },
    {} as Record<string, number>
  );
}

/** Count AVAILABLE units per blood group for a branch. */
export async function countAvailableStockByGroup(bloodBankId: string): Promise<Record<string, number>> {
  const counts = emptyStockCounts();
  const units = await db.bloodUnit.findMany({
    where: { bloodBankId: bloodBankId as any, status: "AVAILABLE" as any },
    select: { bloodGroup: true },
  });
  for (const u of units) {
    const key = STOCK_KEY_BY_GROUP[String(u.bloodGroup ?? "")];
    if (key) counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

type BankStockRow = {
  inventoryMode?: string | null;
  stockAplus?: number | null;
  stockAminus?: number | null;
  stockBplus?: number | null;
  stockBminus?: number | null;
  stockABplus?: number | null;
  stockABminus?: number | null;
  stockOplus?: number | null;
  stockOminus?: number | null;
};

/** Overlay stock fields when branch uses unit-based inventory. */
export function withEffectiveStock<T extends BankStockRow>(
  bank: T,
  liveCounts?: Record<string, number> | null
): T & { effectiveStock: Record<string, number>; inventoryMode: BloodBankInventoryMode } {
  const mode = normalizeInventoryMode(bank.inventoryMode);
  const effectiveStock =
    mode === "UNITS" && liveCounts
      ? { ...liveCounts }
      : STOCK_FIELD_KEYS.reduce(
          (acc, key) => {
            acc[key] = Number((bank as Record<string, unknown>)[key] ?? 0);
            return acc;
          },
          {} as Record<string, number>
        );
  return { ...bank, inventoryMode: mode, effectiveStock };
}

export async function enrichBloodBankStockForPublic<T extends BankStockRow>(bank: T): Promise<T & { effectiveStock: Record<string, number>; inventoryMode: BloodBankInventoryMode }> {
  const mode = normalizeInventoryMode(bank.inventoryMode);
  if (mode === "UNITS") {
    const live = await countAvailableStockByGroup((bank as unknown as { id: string }).id);
    const enriched = withEffectiveStock(bank, live);
    return {
      ...enriched,
      ...STOCK_FIELD_KEYS.reduce(
        (acc, key) => {
          acc[key] = enriched.effectiveStock[key] ?? 0;
          return acc;
        },
        {} as Record<string, number>
      ),
    } as T & { effectiveStock: Record<string, number>; inventoryMode: BloodBankInventoryMode };
  }
  return withEffectiveStock(bank, null);
}
