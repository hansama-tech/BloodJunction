"use client";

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
  return (
    <select
      id={id}
      aria-label={ariaLabel}
      className={
        className ||
        "h-10 min-w-[140px] rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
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
