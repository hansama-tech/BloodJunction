"use client";

import { usePanelText } from "@/lib/bloodbank-panel-text";

import {
  RECEIPT_LAYOUT_OPTIONS,
  normalizeReceiptPrintLayout,
  type ReceiptPrintLayout,
} from "@/lib/blood-issue-receipt-layout";

export default function ReceiptLayoutSelect({
  id,
  value,
  onChange,
  className = "",
}: {
  id?: string;
  value: ReceiptPrintLayout;
  onChange: (layout: ReceiptPrintLayout) => void;
  className?: string;
}) {
  const tr = usePanelText();
  return (
    <select
      id={id}
      aria-label={tr("Receipt print layout")}
      className={`h-10 w-full min-w-0 rounded-md border border-gray-200 bg-white px-2 text-sm text-gray-800 ${className}`}
      value={normalizeReceiptPrintLayout(value)}
      onChange={(e) => onChange(normalizeReceiptPrintLayout(e.target.value))}
    >
      {RECEIPT_LAYOUT_OPTIONS.map((o) => (
        <option key={o.id} value={o.id}>
          {tr(o.label)}
        </option>
      ))}
    </select>
  );
}
