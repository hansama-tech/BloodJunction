import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import type { ReceiptLang } from "@/lib/blood-issue-receipt-i18n";

export async function downloadCombinedReceiptPagesPdf(
  container: HTMLElement,
  filename: string
): Promise<void> {
  const pageEls = container.querySelectorAll<HTMLElement>(".receipt-unit-page");
  if (!pageEls.length) throw new Error("NO_PAGES");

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

  pdf.save(filename);
}

export function governmentPdfFilename(bankName: string, from: string, to: string, lang: ReceiptLang) {
  const safe = (bankName || "bloodbank").replace(/[^\w-]+/g, "_").slice(0, 40);
  return `${safe}_receipts_${from}_to_${to}_${lang}.pdf`;
}
