"use client";

import React, { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import BloodIssueReceiptDocument from "@/components/custom/BloodIssueReceiptDocument";
import ReceiptLangSelect from "@/components/custom/ReceiptLangSelect";
import ReceiptLayoutSelect from "@/components/custom/ReceiptLayoutSelect";
import {
  openBloodIssueReceiptPrintWindow,
  type ReceiptPrintData,
} from "@/lib/blood-issue-receipt-html";
import { type ReceiptLang } from "@/lib/blood-issue-receipt-i18n";
import { type ReceiptPrintLayout, RECEIPT_LAYOUT_OPTIONS } from "@/lib/blood-issue-receipt-layout";
import { getReceiptPrintPages } from "@/lib/blood-issue-receipt-pages";

export type { ReceiptPrintData, ReceiptLang, ReceiptPrintLayout };

export default function BloodIssueReceiptPrint({
  receipt,
  lang,
  layout,
  onLangChange,
  onLayoutChange,
  onClose,
}: {
  receipt: ReceiptPrintData;
  lang: ReceiptLang;
  layout: ReceiptPrintLayout;
  onLangChange: (lang: ReceiptLang) => void;
  onLayoutChange: (layout: ReceiptPrintLayout) => void;
  onClose?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const pageCount = getReceiptPrintPages(receipt, layout).length;
  const layoutHint = RECEIPT_LAYOUT_OPTIONS.find((o) => o.id === layout)?.hint ?? "";

  const handlePrint = () => {
    const ok = openBloodIssueReceiptPrintWindow(receipt, lang, layout);
    if (!ok) {
      alert("Allow pop-ups to print, or use Download PDF below.");
    }
  };

  const handleDownloadPdf = async () => {
    const root = containerRef.current;
    if (!root) return;
    const pageEls = root.querySelectorAll<HTMLElement>(".receipt-unit-page");
    if (!pageEls.length) return;

    setPdfLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 350));
      const pdf = new jsPDF("p", "mm", "a4");
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;

      for (let i = 0; i < pageEls.length; i++) {
        const el = pageEls[i];
        const dataUrl = await toPng(el, {
          quality: 1,
          pixelRatio: 2,
          backgroundColor: "#ffffff",
          cacheBust: true,
        });
        const img = new Image();
        img.src = dataUrl;
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error("Image load failed"));
        });
        const ratio = img.width / img.height;
        let w = maxW;
        let h = w / ratio;
        if (h > maxH) {
          h = maxH;
          w = h * ratio;
        }
        const x = (pageW - w) / 2;
        const y = margin;
        if (i > 0) pdf.addPage();
        pdf.addImage(dataUrl, "PNG", x, y, w, h);
      }

      const safeName = receipt.receiptNumber.replace(/[^\w-]+/g, "_");
      const suffix = pageCount > 1 ? `_${pageCount}units` : "";
      pdf.save(`${safeName}_${lang}${suffix}_blood_issue_receipt.pdf`);
    } catch (e) {
      console.error(e);
      alert("PDF download failed. Try Print → Save as PDF.");
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-4 mb-4 items-end justify-between">
        <div className="flex flex-col gap-1">
          <label htmlFor="receipt-lang-print" className="text-[11px] font-black text-gray-600">
            Receipt language / પહોંચ ભાષા
          </label>
          <ReceiptLangSelect id="receipt-lang-print" value={lang} onChange={onLangChange} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="receipt-layout-print" className="text-[11px] font-black text-gray-600">
            Print layout
          </label>
          <ReceiptLayoutSelect id="receipt-layout-print" value={layout} onChange={onLayoutChange} />
        </div>
        <p className="text-xs text-gray-600 max-w-xs">
          <strong>{pageCount}</strong> print page{pageCount > 1 ? "s" : ""}
          {layoutHint ? ` — ${layoutHint}` : ""}
        </p>
      </div>

      {onClose && (
        <div className="flex flex-wrap gap-2 mb-4 justify-end">
          <Button type="button" variant="outline" className="rounded-xl" onClick={onClose}>
            Close
          </Button>
          <Button type="button" variant="outline" className="rounded-xl" onClick={handlePrint}>
            Print / Save as PDF
          </Button>
          <Button
            type="button"
            className="rounded-xl"
            onClick={handleDownloadPdf}
            disabled={pdfLoading}
          >
            {pdfLoading ? "Creating PDF…" : "Download PDF"}
          </Button>
        </div>
      )}

      <div ref={containerRef} className="flex flex-col items-center gap-4 bg-slate-100 p-2 print:p-0 print:bg-white">
        <BloodIssueReceiptDocument receipt={receipt} lang={lang} layout={layout} />
      </div>
    </div>
  );
}
