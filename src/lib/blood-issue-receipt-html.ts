import {
  getReceiptStrings,
  normalizeReceiptLang,
  type ReceiptLang,
} from "@/lib/blood-issue-receipt-i18n";
import { normalizeReceiptPrintLayout, type ReceiptPrintLayout } from "@/lib/blood-issue-receipt-layout";
import {
  bloodGroupForPage,
  getReceiptPrintPages,
  unitPageLabel,
  unitsForReceiptPage,
  type ReceiptUnitPage,
} from "@/lib/blood-issue-receipt-pages";

export type { ReceiptLang };
export { normalizeReceiptLang, RECEIPT_LANG_OPTIONS } from "@/lib/blood-issue-receipt-i18n";

export type ReceiptPrintData = {
  receiptNumber: string;
  issuedAt: string | Date;
  patientName: string;
  doctorName?: string | null;
  hospitalName?: string | null;
  issuedTo: string;
  unitCount: number;
  collectorName?: string | null;
  collectorMobile?: string | null;
  testingCharges?: string | null;
  bloodBank?: {
    organization?: string;
    address?: string;
    city?: string;
    district?: string;
    state?: string;
    pincode?: string;
    mobileNo?: string;
    altMobileNo?: string;
  };
  bloodRequest?: {
    bloodGroup?: string;
    mobileNo?: string;
  } | null;
  units?: {
    bloodGroup: string;
    barcode?: string | null;
    donorName?: string | null;
    collectedAt?: string | Date | null;
    issuedAt?: string | Date | null;
  }[];
};

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(d: Date) {
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatTime(d: Date) {
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function formatCollected(d: string | Date | null | undefined) {
  if (!d) return "";
  const dt = new Date(d);
  return Number.isNaN(dt.getTime()) ? "" : formatDate(dt);
}

function infoCell(label: string, value: string, wide = false) {
  const display = value.trim() ? escapeHtml(value.trim()) : "—";
  return `<div class="cell${wide ? " wide" : ""}">
    <div class="lbl">${escapeHtml(label)}</div>
    <div class="val">${display}</div>
  </div>`;
}

function unitsTableBody(page: ReceiptUnitPage, issuedDate: Date): string {
  const rows = unitsForReceiptPage(page);
  if (!rows.length) {
    return `<tr>
    <td class="c">1</td>
    <td class="c grp">&nbsp;</td>
    <td>&nbsp;</td>
    <td class="c">&nbsp;</td>
    <td class="c">&nbsp;</td>
    <td>&nbsp;</td>
    <td class="sig-cell">&nbsp;</td>
  </tr>`;
  }
  return rows
    .map((u, i) => {
      const coll = formatCollected(u.collectedAt);
      const issueT = u.issuedAt ? formatTime(new Date(u.issuedAt)) : formatTime(issuedDate);
      return `<tr>
    <td class="c">${i + 1}</td>
    <td class="c grp">${escapeHtml(u.bloodGroup)}</td>
    <td>${escapeHtml(u.barcode || "—")}</td>
    <td class="c">${coll || "&nbsp;"}</td>
    <td class="c">${issueT || "&nbsp;"}</td>
    <td>${u.donorName ? escapeHtml(u.donorName) : "&nbsp;"}</td>
    <td class="sig-cell">&nbsp;</td>
  </tr>`;
    })
    .join("");
}

function receiptSheet(
  page: ReceiptUnitPage,
  issuedDate: Date,
  bankName: string,
  address: string,
  phones: string,
  lang: ReceiptLang
): string {
  const receipt = page.receipt;
  const t = getReceiptStrings(lang);
  const bg = bloodGroupForPage(page);
  const patientMobile = receipt.bloodRequest?.mobileNo || "";
  const pageLbl = unitPageLabel(page, lang);
  const phonePrefix = lang === "en" ? "Ph." : lang === "hi" ? "मो." : "મો.";

  return `
  <div class="sheet receipt-unit-page">
    <div class="header">
      <h1>${escapeHtml(bankName)}</h1>
      <div class="sub">${escapeHtml(t.bankSubtitle)}</div>
      ${address ? `<div class="addr">${escapeHtml(address)}</div>` : ""}
      ${phones ? `<div class="addr">${phonePrefix} ${escapeHtml(phones)}</div>` : ""}
    </div>
    <div class="title-bar">
      <span class="gu">${escapeHtml(t.titleMain)}</span>
      <span class="en">${escapeHtml(t.titleSub)}</span>
    </div>
    <div class="rcp-banner">
      <div>
        <div class="banner-lbl">${escapeHtml(t.receiptNo)}</div>
        <div class="no">${escapeHtml(receipt.receiptNumber)}</div>
        <div class="unit-badge">${escapeHtml(pageLbl)}</div>
      </div>
      <div class="dt">
        <span class="banner-lbl">${escapeHtml(t.date)}</span>
        <strong>${escapeHtml(formatDate(issuedDate))}</strong>
        <span>${escapeHtml(formatTime(issuedDate))}</span>
      </div>
    </div>
    <section class="body-block">
      <div class="info-grid">
        ${infoCell(t.patient, receipt.patientName)}
        ${infoCell(t.mobile, patientMobile)}
        ${infoCell(t.doctor, receipt.doctorName || "")}
        ${infoCell(t.bloodGroup, bg)}
        ${infoCell(t.hospital, receipt.hospitalName || "", true)}
        ${infoCell(t.testing, receipt.testingCharges || "")}
        ${infoCell(t.collector, receipt.collectorName || "")}
        ${infoCell(t.collectorMob, receipt.collectorMobile || "")}
      </div>
      <table class="units">
        <thead>
          <tr>
            <th>${escapeHtml(t.thSr)}<br/><span>${escapeHtml(t.thSrEn)}</span></th>
            <th>${escapeHtml(t.thGroup)}<br/><span>${escapeHtml(t.thGroupEn)}</span></th>
            <th>${escapeHtml(t.thBarcode)}<br/><span>${escapeHtml(t.thBarcodeEn)}</span></th>
            <th>${escapeHtml(t.thCollected)}<br/><span>${escapeHtml(t.thCollectedEn)}</span></th>
            <th>${escapeHtml(t.thIssued)}<br/><span>${escapeHtml(t.thIssuedEn)}</span></th>
            <th>${escapeHtml(t.thDonor)}<br/><span>${escapeHtml(t.thDonorEn)}</span></th>
            <th>${escapeHtml(t.thSign)}<br/><span>${escapeHtml(t.thSignEn)}</span></th>
          </tr>
        </thead>
        <tbody>${unitsTableBody(page, issuedDate)}</tbody>
      </table>
      <p class="terms">${escapeHtml(t.terms)}</p>
      <div class="sigs">
        <div><div class="line"></div><span>${escapeHtml(t.sigCollector)}<br/>${escapeHtml(t.sigCollectorEn)}</span></div>
        <div><div class="line"></div><span>${escapeHtml(t.sigCashier)}<br/>${escapeHtml(t.sigCashierEn)}</span></div>
        <div><div class="line"></div><span>${escapeHtml(t.sigAuthorized)}<br/>${escapeHtml(t.sigAuthorizedEn)}</span></div>
      </div>
    </section>
    <div class="footer-note">
      ${escapeHtml(bankName)} • ${escapeHtml(receipt.receiptNumber)} • ${escapeHtml(pageLbl)} • ${escapeHtml(t.footerComputer)}
    </div>
  </div>`;
}

function printFontLinks(lang: ReceiptLang): string {
  const links = [
    'https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700;800&display=swap',
  ];
  if (lang === "hi") {
    links.push("https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap");
  }
  return links.map((h) => `<link href="${h}" rel="stylesheet" />`).join("\n  ");
}

function printFontFamily(lang: ReceiptLang): string {
  if (lang === "hi") return '"Noto Sans Devanagari", "Noto Sans Gujarati", system-ui, sans-serif';
  if (lang === "gu") return '"Noto Sans Gujarati", system-ui, sans-serif';
  return 'system-ui, "Segoe UI", sans-serif';
}

const PRINT_STYLES = `
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: "Noto Sans Gujarati", "Segoe UI", system-ui, sans-serif;
      font-size: 10px;
      color: #0f172a;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      width: 190mm;
      min-height: 260mm;
      max-height: 277mm;
      margin: 0 auto 12px;
      border: 2px solid #7f1d1d;
      page-break-inside: avoid;
      page-break-after: always;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .sheet:last-child { page-break-after: auto; margin-bottom: 0; }
    .header {
      background: linear-gradient(180deg, #991b1b 0%, #7f1d1d 100%);
      color: #fff;
      text-align: center;
      padding: 6px 10px 5px;
      flex-shrink: 0;
    }
    .header h1 { margin: 0; font-size: 16px; font-weight: 800; text-transform: uppercase; }
    .header .sub { font-size: 9px; opacity: 0.95; }
    .header .addr { font-size: 8px; margin-top: 3px; line-height: 1.3; opacity: 0.92; }
    .title-bar {
      text-align: center;
      padding: 5px 8px;
      border-bottom: 2px solid #7f1d1d;
      background: #fef2f2;
      flex-shrink: 0;
    }
    .title-bar .gu { font-size: 13px; font-weight: 800; color: #7f1d1d; display: block; }
    .title-bar .en { font-size: 9px; font-weight: 700; letter-spacing: 0.1em; color: #334155; }
    .rcp-banner {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 6px 10px;
      border-bottom: 1px solid #cbd5e1;
      flex-shrink: 0;
    }
    .banner-lbl { font-size: 8px; color: #64748b; font-weight: 700; }
    .rcp-banner .no { font-size: 18px; font-weight: 900; color: #b91c1c; line-height: 1.1; }
    .unit-badge {
      font-size: 8px;
      font-weight: 800;
      color: #7f1d1d;
      margin-top: 3px;
      padding: 2px 6px;
      background: #fee2e2;
      border: 1px solid #fca5a5;
      display: inline-block;
      border-radius: 3px;
    }
    .rcp-banner .dt { text-align: right; font-size: 10px; }
    .rcp-banner .dt strong { display: block; font-size: 12px; }
    .body-block { padding: 6px 10px 8px; flex: 1; }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
      margin-bottom: 6px;
    }
    .info-grid .wide { grid-column: 1 / -1; }
    .cell { border: 1px solid #94a3b8; padding: 3px 5px; background: #fafafa; }
    .cell .lbl { font-size: 7px; color: #64748b; font-weight: 700; }
    .cell .lbl .gu { color: #7f1d1d; }
    .cell .val { font-size: 11px; font-weight: 700; margin-top: 1px; }
    table.units { width: 100%; border-collapse: collapse; font-size: 9px; }
    table.units th, table.units td {
      border: 1px solid #334155;
      padding: 5px 3px;
    }
    table.units th {
      background: #1e293b;
      color: #fff;
      font-weight: 700;
      text-align: center;
      line-height: 1.15;
    }
    table.units th span { font-size: 6px; opacity: 0.85; }
    table.units .c { text-align: center; }
    table.units .grp { font-weight: 800; font-size: 11px; }
    table.units .sig-cell { width: 44px; min-height: 28px; }
    .terms {
      font-size: 7px;
      line-height: 1.35;
      margin: 6px 0 2px;
      padding: 4px 5px;
      background: #fffbeb;
      border: 1px solid #fcd34d;
    }
    .sigs {
      display: flex;
      justify-content: space-between;
      gap: 6px;
      margin-top: 8px;
    }
    .sigs > div { flex: 1; text-align: center; font-size: 7px; color: #475569; }
    .sigs .line { border-top: 1px solid #0f172a; margin: 24px 6px 3px; }
    .footer-note {
      text-align: center;
      font-size: 6px;
      color: #64748b;
      padding: 4px;
      border-top: 1px solid #e2e8f0;
      flex-shrink: 0;
    }
    @media print {
      body { padding: 0; }
      .sheet { width: 100%; margin: 0; min-height: auto; max-height: none; }
    }
`;

export function buildBloodIssueReceiptPrintHtml(
  receipt: ReceiptPrintData,
  lang: ReceiptLang = "gu",
  layout: ReceiptPrintLayout = "PER_UNIT"
): string {
  const bank = receipt.bloodBank;
  const issuedDate = receipt.issuedAt ? new Date(receipt.issuedAt) : new Date();
  const address = [bank?.address, bank?.city, bank?.district, bank?.state, bank?.pincode]
    .filter(Boolean)
    .join(", ");
  const phones = [bank?.mobileNo, bank?.altMobileNo].filter(Boolean).join(" / ");
  const bankName = bank?.organization || "Blood Bank";
  const pages = getReceiptPrintPages(receipt, layout);
  const sheets = pages
    .map((p) => receiptSheet(p, issuedDate, bankName, address, phones, lang))
    .join("");
  const fontFamily = printFontFamily(lang);
  const styles = PRINT_STYLES.replace(
    /font-family:[^;]+;/,
    `font-family: ${fontFamily};`
  );

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(receipt.receiptNumber)} — ${escapeHtml(getReceiptStrings(lang).titleMain)}</title>
  <style>${styles}</style>
  ${printFontLinks(lang)}
</head>
<body>
  ${sheets}
  <script>
    window.onload = function() {
      window.focus();
      setTimeout(function() { window.print(); }, 400);
    };
  </script>
</body>
</html>`;
}

export function openBloodIssueReceiptPrintWindow(
  receipt: ReceiptPrintData,
  lang: ReceiptLang = "gu",
  layout: ReceiptPrintLayout = "PER_UNIT"
): boolean {
  const html = buildBloodIssueReceiptPrintHtml(receipt, lang, layout);
  const w = window.open("", "_blank", "noopener,noreferrer,width=800,height=1000");
  if (!w) return false;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
}
