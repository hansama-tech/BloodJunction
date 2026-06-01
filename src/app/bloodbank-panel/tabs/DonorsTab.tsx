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

export function DonorsTab() {
  const panel = useBloodBankPanel();
  if (panel.tab !== "donors") return null;
  const {
    RADIUS_OPTIONS,
    activeBank,
    donorBloodGroup,
    donorGeoHint,
    donorRadiusKm,
    donorRestDays,
    donors,
    donorsFiltersExpanded,
    donorsLoading,
    fetchDonors,
    onlyReadyToContactDonors,
    openDonorDetail,
    setDonorBloodGroup,
    setDonorRadiusKm,
    setDonorsFiltersExpanded,
    setOnlyReadyToContactDonors,
  } = panel;
  return (
    <div className="w-full animate-in fade-in duration-500">
                {!activeBank ? (
                  <p className="text-gray-600">Please register a blood bank first.</p>
                ) : (
                  <>
                    <h3 className="text-lg font-black text-gray-900 mb-3">
                      {donorRadiusKm ? "Donors by distance" : "Donors in your area"}
                    </h3>
    
                    <PanelMobileFilters
                      expanded={donorsFiltersExpanded}
                      onExpandedChange={setDonorsFiltersExpanded}
                      active={!!(donorRadiusKm || donorBloodGroup || !onlyReadyToContactDonors)}
                      className="mb-3"
                    >
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="text-[11px] font-black text-gray-600">Distance</label>
                        <select
                          aria-label="Max distance km from blood bank branch"
                          className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                          value={donorRadiusKm}
                          onChange={(e) => setDonorRadiusKm(e.target.value)}
                        >
                          {RADIUS_OPTIONS.map((o) => (
                            <option key={o.value || "district"} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </div>
    
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="text-[11px] font-black text-gray-600">Blood group</label>
                        <select
                          aria-label="Filter donors by blood group"
                          className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                          value={donorBloodGroup}
                          onChange={(e) => setDonorBloodGroup(e.target.value)}
                        >
                          <option value="">All groups</option>
                          {["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"].map((bg) => (
                            <option key={bg} value={bg}>
                              {bg}
                            </option>
                          ))}
                        </select>
                      </div>
    
                      <div className="flex flex-col gap-1 col-span-2 sm:col-span-1">
                        <label className="text-[11px] font-black text-gray-600">Availability</label>
                        <Button
                          variant={onlyReadyToContactDonors ? "default" : "outline"}
                          className="rounded-xl h-10 w-full"
                          onClick={() => setOnlyReadyToContactDonors((v) => !v)}
                        >
                          {onlyReadyToContactDonors ? "Ready to contact" : "Show all"}
                        </Button>
                      </div>
    
                      <div className="flex flex-col gap-1 col-span-2 sm:col-span-1">
                        <label className="text-[11px] font-black text-gray-600">&nbsp;</label>
                        <Button
                          variant="outline"
                          className="rounded-xl h-10 w-full"
                          onClick={() => fetchDonors(activeBank.id)}
                          disabled={donorsLoading}
                        >
                          Refresh
                        </Button>
                      </div>
                    </PanelMobileFilters>
    
                    <Accordion type="single" collapsible className="mb-3">
                      <AccordionItem value="donor-rules" className="border border-gray-100 rounded-xl px-3 bg-gray-50/80">
                        <AccordionTrigger className="py-2.5 text-xs font-bold text-gray-600 hover:no-underline [&>svg]:h-4 [&>svg]:w-4">
                          Donor spacing rules
                        </AccordionTrigger>
                        <AccordionContent className="text-xs text-gray-600 pb-3 space-y-2">
                          <p>
                            {donorRadiusKm ? (
                              <>Sorted by distance when donor coordinates exist.</>
                            ) : (
                              <>
                                District-wide list for <span className="font-semibold">{activeBank.district}</span>,{" "}
                                <span className="font-semibold">{activeBank.state}</span>.
                              </>
                            )}
                          </p>
                          <p>
                            Whole-blood spacing: <span className="font-semibold">{donorRestDays} days</span> after last donation.
                            “Ready to contact” needs spacing + availability flag.
                          </p>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
    
                    {donorGeoHint ? (
                      <p
                        className={`text-sm mb-4 ${
                          /ignored|none store map|empty|No donors inside/i.test(donorGeoHint)
                            ? "text-amber-800 font-medium"
                            : "text-slate-600"
                        }`}
                      >
                        {donorGeoHint}
                      </p>
                    ) : null}
    
                    {donorsLoading ? (
                      <p className="text-gray-600">Loading donors...</p>
                    ) : donors.length === 0 ? (
                      <div className="space-y-2 text-gray-600">
                        <p>No donors matched these filters.</p>
                        <ul className="list-disc pl-5 text-sm space-y-1">
                          <li>
                            Switch to <span className="font-semibold">Show all</span> to include cooling-off or not-available
                            donors.
                          </li>
                          <li>Clear blood group dropdown to see every group.</li>
                          {donorRadiusKm ? (
                            <li>
                              Use <span className="font-semibold">District (no km filter)</span> if donor records lack GPS /
                              latitude-longitude—km mode hides everyone without coordinates on file.
                            </li>
                          ) : null}
                        </ul>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {donors.map((d: any) => (
                          <div key={d.id} className="rounded-2xl border border-gray-100 p-4">
                            <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                              <div>
                                <p className="font-black text-gray-900 inline-flex flex-wrap items-center gap-x-1 gap-y-1">
                                  <button
                                    type="button"
                                    aria-label={`View details for donor ${d.fullName}`}
                                    className="text-left hover:underline decoration-primary underline-offset-2 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                                    onClick={() => openDonorDetail(d.id)}
                                  >
                                    {d.fullName}
                                  </button>{" "}
                                  <span className="ml-2 inline-flex rounded-lg bg-red-50 text-primary border border-red-100 px-2 py-0.5 text-[11px] font-black">
                                    {d.bloodGroup}
                                  </span>
                                  {d.isAvailable === false && (
                                    <span className="ml-2 inline-flex rounded-lg bg-gray-50 text-gray-700 border border-gray-100 px-2 py-0.5 text-[11px] font-black">
                                      Not available
                                    </span>
                                  )}
                                  {!onlyReadyToContactDonors && d.intervalEligible === false && d.coolingOffUntil ? (
                                    <span className="ml-2 inline-flex rounded-lg bg-amber-50 text-amber-900 border border-amber-100 px-2 py-0.5 text-[11px] font-black">
                                      Cool until {d.coolingOffUntil}
                                    </span>
                                  ) : null}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">
                                  {d.village}, {d.city}
                                  {typeof d.distanceKm === "number" ? ` • ~${d.distanceKm} km away` : ""} • {d.mobileNo}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                  Last donation: <span className="font-semibold">{d.lastDonationDate || "N/A"}</span>
                                  {typeof d.daysSinceLastDonation === "number" ? (
                                    <> · {d.daysSinceLastDonation} days since</>
                                  ) : null}
                                </p>
                              </div>
    
                              <div className="flex flex-col gap-2">
                                <a
                                  className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-black text-gray-900 hover:bg-gray-50"
                                  href={`tel:${d.mobileNo}`}
                                >
                                  Call
                                </a>
                                <a
                                  className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-3 py-2 text-sm font-black text-white hover:bg-emerald-700"
                                  href={`https://wa.me/91${String(d.mobileNo).replace(/\D/g, "")}?text=${encodeURIComponent(
                                    `Hello ${d.fullName}, we need ${d.bloodGroup} blood in ${activeBank.city}. Can you help?`
                                  )}`}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  WhatsApp
                                </a>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
  );
}
