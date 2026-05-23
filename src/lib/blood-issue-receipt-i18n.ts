export type ReceiptLang = "gu" | "hi" | "en";

export const RECEIPT_LANG_OPTIONS: { id: ReceiptLang; label: string }[] = [
  { id: "gu", label: "ગુજરાતી" },
  { id: "hi", label: "हिंदी" },
  { id: "en", label: "English" },
];

export function normalizeReceiptLang(v: unknown): ReceiptLang {
  const s = String(v ?? "").toLowerCase();
  if (s === "hi" || s === "hindi") return "hi";
  if (s === "en" || s === "english") return "en";
  return "gu";
}

export type ReceiptStrings = {
  bankSubtitle: string;
  titleMain: string;
  titleSub: string;
  receiptNo: string;
  date: string;
  patient: string;
  mobile: string;
  doctor: string;
  hospital: string;
  bloodGroup: string;
  testing: string;
  collector: string;
  collectorMob: string;
  thSr: string;
  thSrEn: string;
  thGroup: string;
  thGroupEn: string;
  thBarcode: string;
  thBarcodeEn: string;
  thCollected: string;
  thCollectedEn: string;
  thIssued: string;
  thIssuedEn: string;
  thDonor: string;
  thDonorEn: string;
  thSign: string;
  thSignEn: string;
  terms: string;
  sigCollector: string;
  sigCollectorEn: string;
  sigCashier: string;
  sigCashierEn: string;
  sigAuthorized: string;
  sigAuthorizedEn: string;
  unitPageSingle: string;
  unitPageOf: (n: number, total: number) => string;
  unitPageAllUnits: (n: number) => string;
  footerComputer: string;
};

const STRINGS: Record<ReceiptLang, ReceiptStrings> = {
  gu: {
    bankSubtitle: "રક્તપેટીકા",
    titleMain: "લોહી વિતરણ પહોંચ",
    titleSub: "BLOOD ISSUE RECEIPT",
    receiptNo: "પહોંચ નં.",
    date: "તારીખ",
    patient: "દર્દીનું નામ",
    mobile: "મોબાઇલ",
    doctor: "ડોક્ટર",
    hospital: "હોસ્પિટલ",
    bloodGroup: "લોહી જૂથ",
    testing: "તપાસ ખર્ચ",
    collector: "લઈ જનાર",
    collectorMob: "લઈ જનાર મો.",
    thSr: "ક્રમ",
    thSrEn: "Sr",
    thGroup: "જૂથ",
    thGroupEn: "Group",
    thBarcode: "બારકોડ",
    thBarcodeEn: "Barcode",
    thCollected: "એકત્રણ",
    thCollectedEn: "Collected",
    thIssued: "વિતરણ",
    thIssuedEn: "Issued",
    thDonor: "ડોનર",
    thDonorEn: "Donor",
    thSign: "સહી",
    thSignEn: "Sign",
    terms:
      "નોંધ: લોહી આપ્યા પછી પરત થઈ શકશે નહીં. પહોંચ સાથે લોહી લેવી ફરજિયાત. / Blood cannot be returned. Receipt mandatory.",
    sigCollector: "લોહી લઈ જનારની સહી",
    sigCollectorEn: "Collector",
    sigCashier: "નાણાં સ્વીકારનાર",
    sigCashierEn: "Cashier",
    sigAuthorized: "અધિકૃત સહી",
    sigAuthorizedEn: "Authorized",
    unitPageSingle: "એક યુનિટ",
    unitPageOf: (n, total) => `યુનિટ ${n} / ${total}`,
    unitPageAllUnits: (n) => (n === 1 ? "બધી યુનિટ — 1 બેગ" : `બધી યુનિટ — ${n} બેગ (1 પાનું)`),
    footerComputer: "કમ્પ્યુટર પહોંચ",
  },
  hi: {
    bankSubtitle: "रक्त बैंक",
    titleMain: "रक्त वितरण रसीद",
    titleSub: "BLOOD ISSUE RECEIPT",
    receiptNo: "रसीद नं.",
    date: "दिनांक",
    patient: "मरीज का नाम",
    mobile: "मोबाइल",
    doctor: "डॉक्टर",
    hospital: "अस्पताल",
    bloodGroup: "रक्त समूह",
    testing: "जांच शुल्क",
    collector: "लेने वाला",
    collectorMob: "लेने वाला मो.",
    thSr: "क्रम",
    thSrEn: "Sr",
    thGroup: "समूह",
    thGroupEn: "Group",
    thBarcode: "बारकोड",
    thBarcodeEn: "Barcode",
    thCollected: "एकत्रण",
    thCollectedEn: "Collected",
    thIssued: "वितरण",
    thIssuedEn: "Issued",
    thDonor: "दाता",
    thDonorEn: "Donor",
    thSign: "हस्ताक्षर",
    thSignEn: "Sign",
    terms:
      "नोट: रक्त वापस नहीं लिया जा सकता। रसीद के बिना रक्त नहीं दिया जाएगा। / Blood cannot be returned. Receipt mandatory.",
    sigCollector: "रक्त लेने वाले के हस्ताक्षर",
    sigCollectorEn: "Collector",
    sigCashier: "कैशियर",
    sigCashierEn: "Cashier",
    sigAuthorized: "अधिकृत हस्ताक्षर",
    sigAuthorizedEn: "Authorized",
    unitPageSingle: "एक यूनिट",
    unitPageOf: (n, total) => `यूनिट ${n} / ${total}`,
    unitPageAllUnits: (n) => (n === 1 ? "सभी यूनिट — 1 बैग" : `सभी यूनिट — ${n} बैग (1 पृष्ठ)`),
    footerComputer: "कंप्यूटर रसीद",
  },
  en: {
    bankSubtitle: "Blood Bank",
    titleMain: "BLOOD ISSUE RECEIPT",
    titleSub: "Blood Distribution Receipt",
    receiptNo: "Receipt No.",
    date: "Date",
    patient: "Patient Name",
    mobile: "Mobile",
    doctor: "Doctor",
    hospital: "Hospital",
    bloodGroup: "Blood Group",
    testing: "Testing Charges",
    collector: "Collector",
    collectorMob: "Collector Mobile",
    thSr: "Sr",
    thSrEn: "No.",
    thGroup: "Group",
    thGroupEn: "Blood",
    thBarcode: "Barcode",
    thBarcodeEn: "Bag ID",
    thCollected: "Collected",
    thCollectedEn: "Date",
    thIssued: "Issued",
    thIssuedEn: "Time",
    thDonor: "Donor",
    thDonorEn: "Name",
    thSign: "Sign",
    thSignEn: "Auth",
    terms: "Note: Blood cannot be returned after issue. Receipt is mandatory for collection.",
    sigCollector: "Collector Signature",
    sigCollectorEn: "Collector",
    sigCashier: "Cashier Signature",
    sigCashierEn: "Cashier",
    sigAuthorized: "Authorized Signature",
    sigAuthorizedEn: "Authorized",
    unitPageSingle: "Single unit",
    unitPageOf: (n, total) => `Unit ${n} of ${total}`,
    unitPageAllUnits: (n) => (n === 1 ? "All units — 1 bag" : `All units — ${n} bags (1 page)`),
    footerComputer: "Computer-generated receipt",
  },
};

export function getReceiptStrings(lang: ReceiptLang): ReceiptStrings {
  return STRINGS[lang] ?? STRINGS.gu;
}
