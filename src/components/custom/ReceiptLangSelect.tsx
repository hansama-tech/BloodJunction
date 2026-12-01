"use client";

import { usePanelText } from "@/lib/bloodbank-panel-text";

import {
  RECEIPT_LANG_OPTIONS,
  normalizeReceiptLang,
  type ReceiptLang,
} from "@/lib/blood-issue-receipt-i18n";

export default function ReceiptLangSelect({
  id,
  value,
  onChange,
  className = "",
  "aria-label": ariaLabel = "Receipt language",
}: {
  id?: string;
  value: ReceiptLang;
  onChange: (lang: ReceiptLang) => void;
  className?: string;
  "aria-label"?: string;
}) {
  const tr = usePanelText();
  return (
    <select
      id={id}
      aria-label={tr(ariaLabel)}
      className={
        className ||
        "h-10 w-full min-w-0 rounded-md border border-gray-200 bg-white px-2 text-sm text-gray-800"
      }
      value={value}
      onChange={(e) => onChange(normalizeReceiptLang(e.target.value))}
    >
      {RECEIPT_LANG_OPTIONS.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
