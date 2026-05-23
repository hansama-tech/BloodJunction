"use client";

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
  return (
    <select
      id={id}
      aria-label="Receipt print layout"
      className={`h-10 min-w-[220px] rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800 ${className}`}
      value={normalizeReceiptPrintLayout(value)}
      onChange={(e) => onChange(normalizeReceiptPrintLayout(e.target.value))}
    >
      {RECEIPT_LAYOUT_OPTIONS.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
