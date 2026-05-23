"use client";

import React from "react";
import type { ReceiptPrintData } from "@/lib/blood-issue-receipt-html";
import {
  getReceiptStrings,
  type ReceiptLang,
} from "@/lib/blood-issue-receipt-i18n";
import type { ReceiptPrintLayout } from "@/lib/blood-issue-receipt-layout";
import {
  bloodGroupForPage,
  getReceiptPrintPages,
  unitPageLabel,
  unitsForReceiptPage,
  type ReceiptUnitPage,
} from "@/lib/blood-issue-receipt-pages";

function formatDate(d: Date) {
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatTime(d: Date) {
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function fontFamilyForLang(lang: ReceiptLang): string {
  if (lang === "hi") return "'Noto Sans Devanagari', 'Noto Sans Gujarati', system-ui, sans-serif";
  if (lang === "gu") return "'Noto Sans Gujarati', system-ui, sans-serif";
  return "system-ui, 'Segoe UI', sans-serif";
}

function FontLinks({ lang }: { lang: ReceiptLang }) {
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;800&display=swap"
        rel="stylesheet"
      />
      {lang === "hi" ? (
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      ) : null}
    </>
  );
}

function InfoCell({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`border border-slate-400 bg-slate-50 px-1.5 py-1 ${wide ? "col-span-2" : ""}`}>
      <div className="text-[7px] text-red-900 font-bold">{label}</div>
      <div className="text-[11px] font-bold mt-0.5">{value || "—"}</div>
    </div>
  );
}

function ReceiptUnitPageSheet({
  receipt,
  page,
  issuedDate,
  lang,
}: {
  receipt: ReceiptPrintData;
  page: ReceiptUnitPage;
  issuedDate: Date;
  lang: ReceiptLang;
}) {
  const bank = receipt.bloodBank;
  const t = getReceiptStrings(lang);
  const address = [bank?.address, bank?.city, bank?.district, bank?.state, bank?.pincode]
    .filter(Boolean)
    .join(", ");
  const phones = [bank?.mobileNo, bank?.altMobileNo].filter(Boolean).join(" / ");
  const tableUnits = unitsForReceiptPage(page);
  const patientMobile = receipt.bloodRequest?.mobileNo || "—";
  const pageLbl = unitPageLabel(page, lang);
  const phonePrefix = lang === "en" ? "Ph." : lang === "hi" ? "मो." : "મો.";

  return (
    <div
      className="receipt-unit-page w-[190mm] min-h-[260mm] max-h-[277mm] mx-auto mb-4 border-2 border-red-900 bg-white flex flex-col overflow-hidden print:mb-0 print:break-after-page last:print:break-after-auto"
      style={{ fontFamily: fontFamilyForLang(lang) }}
    >
      <div className="bg-gradient-to-b from-red-700 to-red-900 text-white text-center py-1.5 px-2 shrink-0">
        <h1 className="text-base font-extrabold uppercase m-0">{bank?.organization || "Blood Bank"}</h1>
        <p className="text-[9px] opacity-95">{t.bankSubtitle}</p>
        {address ? <p className="text-[8px] mt-0.5 opacity-90 leading-snug">{address}</p> : null}
        {phones ? (
          <p className="text-[8px] opacity-90">
            {phonePrefix} {phones}
          </p>
        ) : null}
      </div>

      <div className="text-center py-1 border-b-2 border-red-900 bg-red-50 shrink-0">
        <span className="block text-[13px] font-extrabold text-red-900">{t.titleMain}</span>
        <span className="block text-[9px] font-bold tracking-wide text-slate-700">{t.titleSub}</span>
      </div>

      <div className="flex justify-between items-start px-2.5 py-1.5 border-b border-slate-300 shrink-0">
        <div>
          <p className="text-[8px] text-slate-500 font-bold">{t.receiptNo}</p>
          <p className="text-lg font-black text-red-700 leading-tight">{receipt.receiptNumber}</p>
          <span className="inline-block mt-0.5 text-[8px] font-extrabold text-red-900 bg-red-100 border border-red-300 px-1.5 py-0.5 rounded">
            {pageLbl}
          </span>
        </div>
        <div className="text-right text-[10px]">
          <p className="text-slate-500 font-bold">{t.date}</p>
          <p className="font-bold">{formatDate(issuedDate)}</p>
          <p>{formatTime(issuedDate)}</p>
        </div>
      </div>

      <section className="px-2.5 py-1.5 flex-1">
        <div className="grid grid-cols-2 gap-1 mb-1.5">
          <InfoCell label={t.patient} value={receipt.patientName} />
          <InfoCell label={t.mobile} value={patientMobile} />
          <InfoCell label={t.doctor} value={receipt.doctorName || "—"} />
          <InfoCell label={t.bloodGroup} value={bloodGroupForPage(page)} />
          <InfoCell label={t.hospital} value={receipt.hospitalName || "—"} wide />
          <InfoCell label={t.testing} value={receipt.testingCharges || "—"} />
          <InfoCell label={t.collector} value={receipt.collectorName || "—"} />
          <InfoCell label={t.collectorMob} value={receipt.collectorMobile || "—"} />
        </div>

        <table className="w-full border-collapse text-[9px]">
          <thead>
            <tr className="bg-slate-800 text-white">
              <th className="border border-slate-900 p-1 text-center font-bold">
                {t.thSr}
                <span className="block text-[6px] font-semibold opacity-85">{t.thSrEn}</span>
              </th>
              <th className="border border-slate-900 p-1 text-center font-bold">
                {t.thGroup}
                <span className="block text-[6px] font-semibold opacity-85">{t.thGroupEn}</span>
              </th>
              <th className="border border-slate-900 p-1 text-center font-bold">
                {t.thBarcode}
                <span className="block text-[6px] font-semibold opacity-85">{t.thBarcodeEn}</span>
              </th>
              <th className="border border-slate-900 p-1 text-center font-bold">
                {t.thCollected}
                <span className="block text-[6px] font-semibold opacity-85">{t.thCollectedEn}</span>
              </th>
              <th className="border border-slate-900 p-1 text-center font-bold">
                {t.thIssued}
                <span className="block text-[6px] font-semibold opacity-85">{t.thIssuedEn}</span>
              </th>
              <th className="border border-slate-900 p-1 text-center font-bold">
                {t.thDonor}
                <span className="block text-[6px] font-semibold opacity-85">{t.thDonorEn}</span>
              </th>
              <th className="border border-slate-900 p-1 text-center font-bold w-11">
                {t.thSign}
                <span className="block text-[6px] font-semibold opacity-85">{t.thSignEn}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {tableUnits.length === 0 ? (
              <tr>
                <td className="border border-slate-800 p-1 text-center font-bold">1</td>
                <td className="border border-slate-800 p-1 text-center font-extrabold text-sm">—</td>
                <td className="border border-slate-800 p-1 font-semibold">—</td>
                <td className="border border-slate-800 p-1 text-center">—</td>
                <td className="border border-slate-800 p-1 text-center">—</td>
                <td className="border border-slate-800 p-1 text-[8px]">—</td>
                <td className="border border-slate-800 p-1 min-h-[28px]" />
              </tr>
            ) : (
              tableUnits.map((u, i) => (
                <tr key={`${u.bloodGroup}-${u.barcode ?? i}`}>
                  <td className="border border-slate-800 p-1 text-center font-bold">{i + 1}</td>
                  <td className="border border-slate-800 p-1 text-center font-extrabold text-sm">{u.bloodGroup}</td>
                  <td className="border border-slate-800 p-1 font-semibold">{u.barcode || "—"}</td>
                  <td className="border border-slate-800 p-1 text-center">
                    {u.collectedAt ? formatDate(new Date(u.collectedAt)) : "—"}
                  </td>
                  <td className="border border-slate-800 p-1 text-center">
                    {u.issuedAt ? formatTime(new Date(u.issuedAt)) : formatTime(issuedDate)}
                  </td>
                  <td className="border border-slate-800 p-1 text-[8px]">{u.donorName || "—"}</td>
                  <td className="border border-slate-800 p-1 min-h-[28px]" />
                </tr>
              ))
            )}
          </tbody>
        </table>

        <p className="text-[7px] leading-snug my-1.5 p-1 bg-amber-50 border border-amber-300">{t.terms}</p>

        <div className="flex justify-between gap-1 text-[7px] text-slate-600">
          {[
            [t.sigCollector, t.sigCollectorEn],
            [t.sigCashier, t.sigCashierEn],
            [t.sigAuthorized, t.sigAuthorizedEn],
          ].map(([gu, en]) => (
            <div key={en} className="flex-1 text-center">
              <div className="border-t border-slate-900 mt-6 mx-1" />
              <span className="block font-semibold">{gu}</span>
              <span>{en}</span>
            </div>
          ))}
        </div>
      </section>

      <p className="text-center text-[6px] text-slate-500 py-1 border-t border-slate-200 shrink-0">
        {bank?.organization || "Blood Bank"} • {receipt.receiptNumber} • {pageLbl}
      </p>
    </div>
  );
}

export default function BloodIssueReceiptDocument({
  receipt,
  lang = "gu",
  layout = "PER_UNIT",
  className = "",
}: {
  receipt: ReceiptPrintData;
  lang?: ReceiptLang;
  layout?: ReceiptPrintLayout;
  className?: string;
}) {
  const issuedDate = receipt.issuedAt ? new Date(receipt.issuedAt) : new Date();
  const pages = getReceiptPrintPages(receipt, layout);

  return (
    <div className={`blood-issue-receipt-doc ${className}`}>
      <FontLinks lang={lang} />
      {pages.map((page) => (
        <ReceiptUnitPageSheet
          key={page.unitIndex}
          receipt={receipt}
          page={page}
          issuedDate={issuedDate}
          lang={lang}
        />
      ))}
    </div>
  );
}
