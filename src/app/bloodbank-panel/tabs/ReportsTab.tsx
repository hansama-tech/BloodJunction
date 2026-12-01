"use client";

import { usePanelText } from "@/lib/bloodbank-panel-text";

import { PanelState } from "@/components/custom/bloodbank-panel/PanelState";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { toast } from "@/components/ui/use-toast";
import { bearerAuthHeaders, getJwtFromCookie, hasClientAuthSession } from "@/lib/client-auth";
import {
  ALLOWED_NEXT_BLOOD_UNIT_STATUSES,
  type BloodUnitLifecycleStatus,
  isKnownBloodUnitStatus,
} from "@/lib/blood-unit-status";
import {
  Building2,
  CalendarHeart,
  CheckCircle2,
  ChevronDown,
  ChevronLeftSquare,
  ChevronRight,
  ClipboardList,
  Droplets,
  ExternalLink,
  LayoutDashboard,
  MapPin,
  Plus,
  BarChart3,
  Settings,
  Trash2,
  TestTubeIcon,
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
import ProBloodBank from "@/components/custom/ProBloodBank";
import PanelStepSection from "@/components/custom/bloodbank-panel/PanelStepSection";
import PanelMobileFilters from "@/components/custom/bloodbank-panel/PanelMobileFilters";
import { normalizeCampBannerVariant, sanitizeBannerImageUrl } from "@/lib/camp-banner";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";
import BloodIssueReceiptPrint from "@/components/custom/BloodIssueReceiptPrint";
import ReceiptLangSelect from "@/components/custom/ReceiptLangSelect";
import GovernmentReceiptExport from "@/components/custom/GovernmentReceiptExport";
import { normalizeReceiptLang, type ReceiptLang } from "@/lib/blood-issue-receipt-i18n";
import { normalizeReceiptPrintLayout, type ReceiptPrintLayout } from "@/lib/blood-issue-receipt-layout";
import ReceiptLayoutSelect from "@/components/custom/ReceiptLayoutSelect";
import { parseUnitsFromBloodQuantity } from "@/lib/blood-request-quantity";

import { useBloodBankPanel } from "../BloodBankPanelContext";
import { walkinGeoSeedFromBank, unitCardTheme, isoToDatetimeLocalValue, campVenueAddressLine } from "../panel-constants";

export function ReportsTab() {
  const tr = usePanelText();
  const panel = useBloodBankPanel();
  if (panel.tab !== "reports") return null;
  const {
    activeBank,
    report,
    reportError,
    reportLoading,
    fetchReport,
  } = panel;
  return (
    <div className="w-full space-y-3">
                {!activeBank ? (
                  <p className="text-gray-600">{tr("Please register a blood bank first.")}</p>
                ) : reportLoading ? (
                  <PanelState loading>{tr("Loading report…")}</PanelState>
                ) : !report ? (
                  <PanelState loading={!reportError} retry={reportError ? () => fetchReport(activeBank.id) : undefined}>
                    {reportError ? tr("Could not load this branch’s report.") : tr("Loading report…")}
                  </PanelState>
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                    {[
                      { label: tr("Total units"), value: report.unitsTotal },
                      { label: tr("Available units"), value: report.unitsAvailable },
                      { label: tr("Collected"), value: report.unitsCollected },
                      { label: tr("In testing"), value: report.unitsTesting },
                      { label: tr("Expiring in 7 days"), value: report.unitsExpiredSoon },
                      { label: tr("Open requests nearby"), value: report.requestsOpenNearby },
                      { label: tr("Claimed requests"), value: report.requestsClaimed },
                      { label: tr("Fulfilled (last 30 days)"), value: report.requestsFulfilledLast30Days },
                      { label: tr("Upcoming camps"), value: report.upcomingCamps },
                    ].map((k) => (
                      <div key={k.label} className="rounded-lg border border-slate-200 bg-white p-3">
                        <p className="text-xs font-medium text-slate-600">{k.label}</p>
                        <p className="mt-1 text-xl font-semibold tabular-nums text-slate-950">{k.value ?? 0}</p>
                      </div>
                    ))}
                  </div>
                )}
                {activeBank?.id ? (
                  <GovernmentReceiptExport
                    bloodBankId={activeBank.id}
                    bankName={activeBank.organization || "Blood Bank"}
                    defaultLang={normalizeReceiptLang(activeBank.receiptLanguage)}
                    defaultPrintLayout={normalizeReceiptPrintLayout(activeBank.receiptPrintLayout)}
                  />
                ) : null}
              </div>
  );
}
