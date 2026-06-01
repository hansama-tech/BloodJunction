"use client";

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
  const panel = useBloodBankPanel();
  if (panel.tab !== "reports") return null;
  const {
    activeBank,
    camps,
    report,
    reportLoading,
    units,
  } = panel;
  return (
    <div className="w-full animate-in fade-in duration-500">
                {!activeBank ? (
                  <p className="text-gray-600">Please register a blood bank first.</p>
                ) : reportLoading ? (
                  <p className="text-gray-600">Loading report...</p>
                ) : !report ? (
                  <p className="text-gray-600">No report data.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: "Total units", value: report.unitsTotal },
                      { label: "Available units", value: report.unitsAvailable },
                      { label: "Collected", value: report.unitsCollected },
                      { label: "In testing", value: report.unitsTesting },
                      { label: "Expiring in 7 days", value: report.unitsExpiredSoon },
                      { label: "Open requests nearby", value: report.requestsOpenNearby },
                      { label: "Claimed requests", value: report.requestsClaimed },
                      { label: "Fulfilled (last 30 days)", value: report.requestsFulfilledLast30Days },
                      { label: "Upcoming camps", value: report.upcomingCamps },
                    ].map((k) => (
                      <div key={k.label} className="rounded-2xl border border-gray-100 p-5 bg-gray-50">
                        <p className="text-sm font-black text-gray-500">{k.label}</p>
                        <p className="text-3xl font-black text-gray-900 mt-2">{k.value ?? 0}</p>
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
