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

export function RequestsTab() {
  const panel = useBloodBankPanel();
  if (panel.tab !== "requests") return null;
  const {
    RADIUS_OPTIONS,
    activeBank,
    claimedRequests,
    openRequests,
    openRequestsGeoHint,
    openRequestsListUsedKmSort,
    openRequestsRadiusKm,
    requestsFiltersExpanded,
    requestsLoading,
    setOpenRequestsRadiusKm,
    setRequestsFiltersExpanded,
    updateRequest,
  } = panel;
  return (
    <div className="w-full animate-in fade-in duration-500">
                {!activeBank ? (
                  <p className="text-gray-600">Please register a blood bank first.</p>
                ) : requestsLoading ? (
                  <p className="text-gray-600">Loading requests...</p>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="lg:col-span-2 space-y-3 mb-1">
                      <PanelMobileFilters
                        label="Distance filter"
                        expanded={requestsFiltersExpanded}
                        onExpandedChange={setRequestsFiltersExpanded}
                        active={!!openRequestsRadiusKm}
                        className="mb-0"
                      >
                        <div className="flex flex-col gap-1 min-w-0 col-span-2 sm:col-span-4 lg:col-span-1">
                          <label htmlFor="req-radius-km" className="text-[11px] font-black text-gray-600">
                            Max distance from branch
                          </label>
                          <select
                            id="req-radius-km"
                            className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                            value={openRequestsRadiusKm}
                            onChange={(e) => setOpenRequestsRadiusKm(e.target.value)}
                          >
                            {RADIUS_OPTIONS.map((o) => (
                              <option key={o.value || "district"} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </PanelMobileFilters>
    
                      <Accordion type="single" collapsible>
                        <AccordionItem value="req-help" className="border border-gray-100 rounded-xl px-3 bg-gray-50/80">
                          <AccordionTrigger className="py-2.5 text-xs font-bold text-gray-600 hover:no-underline [&>svg]:h-4 [&>svg]:w-4">
                            How distance filter works
                          </AccordionTrigger>
                          <AccordionContent className="text-xs text-gray-600 pb-3">
                            Claimed orders stay untouched. Open requests sort by nearest km from this branch when GPS is available.
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
    
                      {openRequestsGeoHint ? (
                        <p
                          className={`text-sm ${
                            openRequestsGeoHint.includes("skipped") ? "text-amber-800" : "text-slate-600"
                          }`}
                        >
                          {openRequestsGeoHint}
                        </p>
                      ) : null}
                    </div>
    
                    <div className="rounded-2xl border border-gray-100 p-5">
                      <h3 className="text-lg font-black text-gray-900 mb-3">
                        {openRequestsRadiusKm ? "Open requests (by distance)" : "Open requests (your district)"}
                      </h3>
                      {openRequests.length === 0 ? (
                        <p className="text-sm text-gray-600">No open requests right now.</p>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {openRequests.map((r: any) => (
                            <div key={r.id} className="rounded-2xl border border-gray-100 p-4">
                              <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                                <div>
                                  <p className="font-bold text-gray-900">{r.patientName}</p>
                                  <p className="text-sm text-gray-600">
                                    {r.bloodGroup} • {r.city}, {r.district}
                                    {typeof r.distanceKm === "number"
                                      ? ` • ~${r.distanceKm} km`
                                      : openRequestsListUsedKmSort && openRequestsRadiusKm
                                        ? " • approximate (district; request has no GPS)"
                                        : ""}{" "}
                                    • Need: {r.needDate}
                                  </p>
                                </div>
                                <Button className="rounded-xl" onClick={() => updateRequest(r.id, "CLAIM")}>
                                  Claim
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
    
                    <div className="rounded-2xl border border-gray-100 p-5">
                      <h3 className="text-lg font-black text-gray-900 mb-3">Claimed / fulfilled</h3>
                      {claimedRequests.length === 0 ? (
                        <p className="text-sm text-gray-600">No claimed requests.</p>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {claimedRequests.map((r: any) => (
                            <div key={r.id} className="rounded-2xl border border-gray-100 p-4">
                              <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                                <div>
                                  <p className="font-bold text-gray-900">{r.patientName}</p>
                                  <p className="text-sm text-gray-600">
                                    {r.bloodGroup} • {r.city}, {r.district} • Stage: {r.stage}
                                  </p>
                                </div>
                                <div className="flex gap-2">
                                  {r.stage === "CLAIMED" && (
                                    <>
                                      <Button variant="outline" className="rounded-xl" onClick={() => updateRequest(r.id, "CANCEL")}>
                                        Unclaim
                                      </Button>
                                      <Button className="rounded-xl" onClick={() => updateRequest(r.id, "FULFILL")}>
                                        Fulfilled
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
  );
}
