import fs from "fs";
import path from "path";

const root = "src/app/bloodbank-panel";
const pagePath = path.join(root, "page.tsx");
const src = fs.readFileSync(pagePath, "utf8");
const lines = src.split("\n");

const slice = (from, to) => lines.slice(from - 1, to).join("\n");

const headerImports = slice(1, 76);
const constantsBlock = slice(77, 186);
const hookBody = slice(189, 1850);
const layoutAndDialogs = slice(1852, 4913);

const tabs = [
  { name: "DashboardTab", start: 2086, end: 2212, cond: "dashboard" },
  { name: "InventoryTab", start: 2213, end: 2221, cond: "inventory" },
  { name: "RequestsTab", start: 2222, end: 2349, cond: "requests" },
  { name: "DonorsTab", start: 2350, end: 2546, cond: "donors" },
  { name: "UnitsTab", start: 2547, end: 3104, cond: "units" },
  { name: "CampsTab", start: 3105, end: 3448, cond: "camps" },
  { name: "ReportsTab", start: 3449, end: 3487, cond: "reports" },
  { name: "SettingsTab", start: 3488, end: 3725, cond: "settings" },
];

function extractTabInner(start, end) {
  const block = lines.slice(start - 1, end);
  let inner = block.join("\n");
  inner = inner.replace(/^\s*\{tab === "[^"]+" && \(\n/, "");
  inner = inner.replace(/\n\s*\)\}\s*$/, "");
  return inner.trim();
}

const hookText = hookBody;
const returnNames = new Set();
const patterns = [
  /const \[(\w+),/g,
  /const (\w+) = use(?:State|Memo|Effect|Callback|Ref)\b/g,
  /const (\w+) = async /g,
  /const (\w+) = \([^)]*\)\s*=>/g,
];
for (const re of patterns) {
  let m;
  while ((m = re.exec(hookText))) returnNames.add(m[1]);
}
[
  "navItems",
  "activeNavLabel",
  "displayedUnits",
  "inventoryUserData",
  "availableUnitsForIssue",
  "openUnitsForBloodGroup",
  "selectPanelTab",
].forEach((n) => returnNames.add(n));

const sorted = [...returnNames].filter(Boolean).sort();
const returnBlock = sorted.map((n) => `    ${n},`).join("\n");

fs.mkdirSync(path.join(root, "tabs"), { recursive: true });

const constantsSrc = `import type { BloodUnitUiStatus } from "./panel-types";

${constantsBlock
  .replace(/^type PanelTab =[^\n]+\n\n/m, "")
  .replace(/^type WalkinGeo = \{[\s\S]*?\};\n\n/m, "")
  .replace(/^type BloodUnitUiStatus =[^\n]+\n\n/m, "")}
`;
fs.writeFileSync(path.join(root, "panel-constants.ts"), constantsSrc);

fs.writeFileSync(
  path.join(root, "panel-types.ts"),
  `export type PanelTab = "dashboard" | "inventory" | "requests" | "donors" | "units" | "camps" | "reports" | "settings";

export type WalkinGeo = {
  state: string;
  district: string;
  city: string;
  pincode: string;
  village: string;
  fullAddress: string;
  latitude: number | null;
  longitude: number | null;
};

export type BloodUnitUiStatus = "COLLECTED" | "TESTING" | "AVAILABLE" | "ISSUED" | "DISCARDED";
`
);

fs.writeFileSync(
  path.join(root, "BloodBankPanelContext.tsx"),
  `"use client";

import { createContext, useContext } from "react";
import type { useBloodBankPanelState } from "./useBloodBankPanelState";

export type BloodBankPanelContextValue = ReturnType<typeof useBloodBankPanelState>;

const BloodBankPanelContext = createContext<BloodBankPanelContextValue | null>(null);

export function BloodBankPanelProvider({
  value,
  children,
}: {
  value: BloodBankPanelContextValue;
  children: React.ReactNode;
}) {
  return <BloodBankPanelContext.Provider value={value}>{children}</BloodBankPanelContext.Provider>;
}

export function useBloodBankPanel() {
  const ctx = useContext(BloodBankPanelContext);
  if (!ctx) {
    throw new Error("useBloodBankPanel must be used within BloodBankPanelProvider");
  }
  return ctx;
}
`
);

const hookImports = `${headerImports}
import type { PanelTab } from "./panel-types";
import {
  walkinGeoSeedFromBank,
  isoToDatetimeLocalValue,
  campVenueAddressLine,
  RADIUS_OPTIONS,
  UNIT_DONOR_POOL,
  unitCardTheme,
} from "./panel-constants";
`;

fs.writeFileSync(
  path.join(root, "useBloodBankPanelState.ts"),
  `${hookImports}
export function useBloodBankPanelState() {
${hookBody}
  return {
${returnBlock}
  };
}
`
);

for (const t of tabs) {
  const inner = extractTabInner(t.start, t.end);
  const tabFile = `"use client";

import React from "react";
import { useBloodBankPanel } from "../BloodBankPanelContext";

export function ${t.name}() {
  const p = useBloodBankPanel();
  if (p.tab !== "${t.cond}") return null;
  return (
${inner
  .split("\n")
  .map((l) => "    " + l)
  .join("\n")}
  );
}
`;
  fs.writeFileSync(path.join(root, "tabs", `${t.name}.tsx`), tabFile);
}

let layout = layoutAndDialogs;
layout = layout.replace(/  if \(loading\) return <CustomLoader \/>;\n\n  return \(/, "  return (");
for (const t of tabs) {
  const block = lines.slice(t.start - 1, t.end).join("\n");
  layout = layout.replace(block, `        <${t.name} />`);
}

const layoutBody = layout.split("\n").slice(1).join("\n");

const layoutFile = `"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  ChevronLeftSquare,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import CustomLoader from "@/components/custom/loader";
import { CampBannerUploadButton } from "@/components/custom/CampBannerUploadButton";
import LocationSelector from "@/components/custom/LocationSelector";
import BloodIssueReceiptPrint from "@/components/custom/BloodIssueReceiptPrint";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";
import { sanitizeBannerImageUrl } from "@/lib/camp-banner";
import { useBloodBankPanel } from "./BloodBankPanelContext";
import { DashboardTab } from "./tabs/DashboardTab";
import { InventoryTab } from "./tabs/InventoryTab";
import { RequestsTab } from "./tabs/RequestsTab";
import { DonorsTab } from "./tabs/DonorsTab";
import { UnitsTab } from "./tabs/UnitsTab";
import { CampsTab } from "./tabs/CampsTab";
import { ReportsTab } from "./tabs/ReportsTab";
import { SettingsTab } from "./tabs/SettingsTab";

export function BloodBankPanelLayout() {
  const p = useBloodBankPanel();
  const {
    loading,
    tab,
    mobileNavOpen,
    setMobileNavOpen,
    activeBank,
    accessibleBanks,
    selectedBankId,
    setSelectedBankId,
    navItems,
    selectPanelTab,
    activeNavLabel,
  } = p;

  if (loading) return <CustomLoader />;

${layoutBody}
}
`;

fs.writeFileSync(path.join(root, "BloodBankPanelLayout.tsx"), layoutFile);

fs.writeFileSync(
  pagePath,
  `"use client";

import { BloodBankPanelProvider } from "./BloodBankPanelContext";
import { BloodBankPanelLayout } from "./BloodBankPanelLayout";
import { useBloodBankPanelState } from "./useBloodBankPanelState";

export default function BloodBankPanelPage() {
  const panel = useBloodBankPanelState();
  return (
    <BloodBankPanelProvider value={panel}>
      <BloodBankPanelLayout />
    </BloodBankPanelProvider>
  );
}
`
);

console.log("Split done. Return keys:", sorted.length);
