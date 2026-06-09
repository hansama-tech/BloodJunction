import fs from "fs";
import path from "path";

const root = "src/app/bloodbank-panel";
const oldLines = fs.readFileSync("/tmp/page-old.tsx", "utf8").split("\n");
const hookSrc = fs.readFileSync(path.join(root, "useBloodBankPanelState.ts"), "utf8");

const returnStart = hookSrc.lastIndexOf("  return {");
const returnEnd = hookSrc.indexOf("\n  };", returnStart);
const keys = hookSrc
  .slice(returnStart, returnEnd)
  .split("\n")
  .map((l) => l.trim().replace(/,$/, ""))
  .filter((k) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(k));

const loadingIdx = oldLines.findIndex((l) => l.trim() === "if (loading) return <CustomLoader />;");
const layoutLines = oldLines.slice(loadingIdx + 2); // skip loading + blank, keep `return (`
let layoutBody = layoutLines.join("\n");
// remove trailing `}` of component
if (layoutBody.endsWith("}\n")) layoutBody = layoutBody.slice(0, -2);

const tabs = [
  { name: "DashboardTab", start: 1921, end: 2037 },
  { name: "InventoryTab", start: 2038, end: 2046 },
  { name: "RequestsTab", start: 2047, end: 2174 },
  { name: "DonorsTab", start: 2175, end: 2371 },
  { name: "UnitsTab", start: 2372, end: 2898 },
  { name: "CampsTab", start: 2899, end: 3242 },
  { name: "ReportsTab", start: 3243, end: 3281 },
  { name: "SettingsTab", start: 3282, end: 3519 },
];

for (const t of tabs) {
  const block = oldLines.slice(t.start - 1, t.end).join("\n");
  layoutBody = layoutBody.replace(block, `        <${t.name} />`);
}

const destructure = keys.map((k) => `    ${k},`).join("\n");

const layoutFile = `"use client";

import React from "react";
import Link from "next/link";
import axios from "axios";
import {
  Building2,
  CalendarHeart,
  CheckCircle2,
  ChevronDown,
  ChevronLeftSquare,
  ChevronRight,
  ClipboardList,
  Droplets,
  MapPin,
  Plus,
  TestTubeIcon,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import CustomLoader from "@/components/custom/loader";
import { CampBannerUploadButton } from "@/components/custom/CampBannerUploadButton";
import LocationSelector from "@/components/custom/LocationSelector";
import BloodIssueReceiptPrint from "@/components/custom/BloodIssueReceiptPrint";
import ReceiptLangSelect from "@/components/custom/ReceiptLangSelect";
import ReceiptLayoutSelect from "@/components/custom/ReceiptLayoutSelect";
import BarcodeScanButton from "@/components/custom/bloodbank-panel/BarcodeScanButton";
import PanelStepSection from "@/components/custom/bloodbank-panel/PanelStepSection";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";
import { sanitizeBannerImageUrl } from "@/lib/camp-banner";
import { normalizeReceiptLang } from "@/lib/blood-issue-receipt-i18n";
import { normalizeReceiptPrintLayout } from "@/lib/blood-issue-receipt-layout";
import { RADIUS_OPTIONS, UNIT_DONOR_POOL } from "./panel-constants";
import { useBloodBankPanel, type BloodBankPanelContextValue } from "./BloodBankPanelContext";
import { DashboardTab } from "./tabs/DashboardTab";
import { InventoryTab } from "./tabs/InventoryTab";
import { RequestsTab } from "./tabs/RequestsTab";
import { DonorsTab } from "./tabs/DonorsTab";
import { UnitsTab } from "./tabs/UnitsTab";
import { CampsTab } from "./tabs/CampsTab";
import { ReportsTab } from "./tabs/ReportsTab";
import { SettingsTab } from "./tabs/SettingsTab";

export function BloodBankPanelLayout() {
  const panel = useBloodBankPanel();
  if (panel.loading) return <CustomLoader />;
  return <BloodBankPanelLayoutBody panel={panel} />;
}

function BloodBankPanelLayoutBody({ panel }: { panel: BloodBankPanelContextValue }) {
  const {
${destructure}
  } = panel;

${layoutBody}
}
`;

fs.writeFileSync(path.join(root, "BloodBankPanelLayout.tsx"), layoutFile);
console.log("Layout regenerated, keys:", keys.length);
