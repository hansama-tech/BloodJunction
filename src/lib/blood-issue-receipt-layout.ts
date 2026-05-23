export type ReceiptPrintLayout = "PER_UNIT" | "SINGLE_PAGE";

export const RECEIPT_LAYOUT_OPTIONS: { id: ReceiptPrintLayout; label: string; hint: string }[] = [
  {
    id: "PER_UNIT",
    label: "One page per bag",
    hint: "Government style — each unit on its own sheet (same receipt no.).",
  },
  {
    id: "SINGLE_PAGE",
    label: "All units on one page",
    hint: "Office copy — every bag in one table on a single sheet.",
  },
];

export function normalizeReceiptPrintLayout(v: unknown): ReceiptPrintLayout {
  return String(v ?? "").toUpperCase() === "SINGLE_PAGE" ? "SINGLE_PAGE" : "PER_UNIT";
}
