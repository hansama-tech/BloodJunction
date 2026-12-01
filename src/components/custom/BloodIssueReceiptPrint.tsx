"use client";

import { usePanelText } from "@/lib/bloodbank-panel-text";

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
  const tr = usePanelText();
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const pageCount = getReceiptPrintPages(receipt, layout).length;
  const layoutHint = RECEIPT_LAYOUT_OPTIONS.find((o) => o.id === layout)?.hint ?? "";

  const handlePrint = () => {
    const ok = openBloodIssueReceiptPrintWindow(receipt, lang, layout);
    if (!ok) {
      alert(tr("Allow pop-ups to print, or use Download PDF below."));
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
      alert(tr("PDF download failed. Try Print → Save as PDF."));
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end gap-2.5">
        <div className="flex flex-col gap-1">
          <label htmlFor="receipt-lang-print" className="text-[11px] font-black text-gray-600">
            {tr("Receipt language / પહોંચ ભાષા")}
          </label>
          <ReceiptLangSelect id="receipt-lang-print" value={lang} onChange={onLangChange} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="receipt-layout-print" className="text-[11px] font-black text-gray-600">
            {tr("Print layout")}
          </label>
          <ReceiptLayoutSelect id="receipt-layout-print" value={layout} onChange={onLayoutChange} />
        </div>
        <p className="text-xs text-gray-600 max-w-xs">
          {tr("{0} print page(s)", [pageCount])}
          {layoutHint ? ` · ${tr(layoutHint)}` : ""}
        </p>
      </div>

      {onClose && (
        <div className="my-2.5 flex flex-wrap gap-1.5">
          <Button type="button" variant="outline" className="rounded-xl" onClick={onClose}>
            {tr("Close")}
          </Button>
          <Button type="button" variant="outline" className="rounded-xl" onClick={handlePrint}>
            {tr("Print / Save as PDF")}
          </Button>
          <Button
            type="button"
            className="rounded-xl"
            onClick={handleDownloadPdf}
            disabled={pdfLoading}
          >
            {pdfLoading ? tr("Creating PDF…") : tr("Download PDF")}
          </Button>
        </div>
      )}

      <div tabIndex={0} role="region" aria-label={tr("Receipt document")} className="w-full min-w-0 max-w-full overflow-x-auto rounded-md bg-slate-100 p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
        <div ref={containerRef} className="mx-auto w-max min-w-full">
          <BloodIssueReceiptDocument receipt={receipt} lang={lang} layout={layout} />
        </div>
      </div>
    </div>
  );
}
