import type { ReceiptPrintData } from "@/lib/blood-issue-receipt-html";
import { getReceiptStrings, type ReceiptLang } from "@/lib/blood-issue-receipt-i18n";
import { normalizeReceiptPrintLayout, type ReceiptPrintLayout } from "@/lib/blood-issue-receipt-layout";

export type ReceiptUnitPage = {
  receipt: ReceiptPrintData;
  unitIndex: number;
  unitTotal: number;
  unit: NonNullable<ReceiptPrintData["units"]>[number] | null;
  layout: ReceiptPrintLayout;
};

export function getReceiptPrintPages(
  receipt: ReceiptPrintData,
  layout: ReceiptPrintLayout = "PER_UNIT"
): ReceiptUnitPage[] {
  const mode = normalizeReceiptPrintLayout(layout);
  const units = receipt.units?.length ? receipt.units! : [null];

  if (mode === "SINGLE_PAGE") {
    return [
      {
        receipt,
        unitIndex: 1,
        unitTotal: 1,
        unit: null,
        layout: "SINGLE_PAGE",
      },
    ];
  }

  return units.map((unit, i) => ({
    receipt,
    unitIndex: i + 1,
    unitTotal: units.length,
    unit: unit ?? null,
    layout: "PER_UNIT" as const,
  }));
}

/** @deprecated Use getReceiptPrintPages(receipt, "PER_UNIT") */
export function splitReceiptIntoUnitPages(receipt: ReceiptPrintData): ReceiptUnitPage[] {
  return getReceiptPrintPages(receipt, "PER_UNIT");
}

export function unitsForReceiptPage(page: ReceiptUnitPage): NonNullable<ReceiptPrintData["units"]> {
  if (page.layout === "SINGLE_PAGE") {
    return page.receipt.units?.length ? page.receipt.units! : [];
  }
  return page.unit ? [page.unit] : [];
}

export function unitPageLabel(page: ReceiptUnitPage, lang: ReceiptLang = "gu"): string {
  const t = getReceiptStrings(lang);
  if (page.layout === "SINGLE_PAGE") {
    const n = page.receipt.units?.length ?? page.receipt.unitCount ?? 0;
    return t.unitPageAllUnits(n || 1);
  }
  if (page.unitTotal <= 1) return t.unitPageSingle;
  return t.unitPageOf(page.unitIndex, page.unitTotal);
}

export function bloodGroupForPage(page: ReceiptUnitPage): string {
  if (page.layout === "SINGLE_PAGE") {
    const groups = Array.from(new Set((page.receipt.units || []).map((u) => u.bloodGroup).filter(Boolean)));
    if (groups.length === 1) return groups[0]!;
    if (groups.length > 1) return groups.join(", ");
    const fromReq = page.receipt.bloodRequest?.bloodGroup?.trim();
    if (fromReq) return fromReq;
    return "";
  }
  if (page.unit?.bloodGroup) return page.unit.bloodGroup;
  const fromReq = page.receipt.bloodRequest?.bloodGroup?.trim();
  if (fromReq) return fromReq;
  return "";
}
