"use client";

import { usePanelLocale, usePanelText } from "@/lib/bloodbank-panel-text";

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

export function CampsTab() {
  const tr = usePanelText();
  const locale = usePanelLocale();
  const panel = useBloodBankPanel();
  if (panel.tab !== "camps") return null;
  const {
    activeBank,
    campAssignableStaff,
    campAssignedUserIds,
    campBannerImageUrl,
    campCreateFormOpen,
    campDescription,
    campEndAt,
    campLoc,
    campLocNonce,
    campStartAt,
    campTitle,
    camps,
    campsLoading,
    campsError,
    fetchCamps,
    upcomingCampsOnly,
    setUpcomingCampsOnly,
    createCamp,
    donors,
    openCampDriveWorkspace,
    openCampEdit,
    openUnitQueue,
    setCampAssignedUserIds,
    setCampBannerImageUrl,
    setCampCreateFormOpen,
    setCampDescription,
    setCampEndAt,
    setCampLoc,
    setCampLocNonce,
    setCampStartAt,
    setCampTitle,
    tab,
    units,
    updateCampStatus,
    walkinGeoSeedFromBank,
  } = panel;
  const visibleCamps = upcomingCampsOnly
    ? camps.filter((camp) => camp.status === "SCHEDULED" && new Date(camp.startAt).getTime() >= Date.now())
    : camps;
  return (
    <div className="w-full animate-in fade-in duration-500">
                {!activeBank ? (
                  <p className="text-gray-600">{tr("Please register a blood bank first.")}</p>
                ) : (
                  <>
                    <div className="mb-3 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2">
                        <div role="group" aria-label={tr("Camp schedule")} className="flex gap-1">
                          <Button type="button" size="sm" variant={upcomingCampsOnly ? "ghost" : "secondary"} aria-pressed={!upcomingCampsOnly} onClick={() => setUpcomingCampsOnly(false)}>{tr("All camps")}</Button>
                          <Button type="button" size="sm" variant={upcomingCampsOnly ? "secondary" : "ghost"} aria-pressed={upcomingCampsOnly} onClick={() => setUpcomingCampsOnly(true)}>{tr("Upcoming")}</Button>
                        </div>
                        <Button
                          type="button"
                          className="rounded-xl h-10 px-4 font-black shrink-0"
                          onClick={() => {
                            setCampCreateFormOpen(true);
                            if (activeBank) {
                              setCampLoc(walkinGeoSeedFromBank(activeBank));
                              setCampLocNonce((n) => n + 1);
                            }
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" aria-hidden />{" " + tr("Add camp")}
                        </Button>
                      </div>
    
                      {campCreateFormOpen ? (
                      <div className="flex w-full flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
                          <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-5">
                            <label className="text-[11px] font-black text-gray-600">{tr("Title")}</label>
                            <input
                              aria-label={tr("Camp title")}
                              className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                              value={campTitle}
                              onChange={(e) => setCampTitle(e.target.value)}
                              placeholder={tr("e.g. Mega Donation Drive")}
                            />
                          </div>
                          <div className="flex flex-col gap-1 sm:col-span-1 lg:col-span-3">
                            <label className="text-[11px] font-black text-gray-600">{tr("Start")}</label>
                            <input
                              aria-label={tr("Camp start datetime")}
                              type="datetime-local"
                              className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                              value={campStartAt}
                              onChange={(e) => setCampStartAt(e.target.value)}
                            />
                          </div>
                          <div className="flex flex-col gap-1 sm:col-span-1 lg:col-span-4">
                            <label className="text-[11px] font-black text-gray-600">{tr("End (optional)")}</label>
                            <input
                              aria-label={tr("Camp end datetime")}
                              type="datetime-local"
                              className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                              value={campEndAt}
                              onChange={(e) => setCampEndAt(e.target.value)}
                            />
                          </div>
                        </div>
    
                        <div className="rounded-2xl border border-teal-100 bg-teal-50/40 p-3 sm:p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <Label className="text-gray-900 font-black text-[11px] uppercase tracking-wide flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-teal-700" />
                              {tr("Camp venue (search or branch default)")}
                            </Label>
                            {activeBank ? (
                              <Button
                                type="button"
                                variant="outline"
                                className="rounded-lg h-8 text-[11px] font-black bg-white shrink-0"
                                onClick={() => {
                                  setCampLoc(walkinGeoSeedFromBank(activeBank));
                                  setCampLocNonce((n) => n + 1);
                                }}
                              >
                                {tr("Use branch defaults")}
                              </Button>
                            ) : null}
                          </div>
                          <LocationSelector panel
                            key={`camp-loc-${campLocNonce}-${activeBank?.id ?? ""}`}
                            defaultAddress={[activeBank?.city, activeBank?.district, activeBank?.state, "India"].filter(Boolean).join(", ")}
                            placeholder={tr("Search area, landmark, PIN…")}
                            onLocationSelect={(data) =>
                              setCampLoc({
                                state: data.state || "",
                                district: data.district || "",
                                city: data.city || "",
                                pincode: data.pincode || "",
                                village: data.village || "",
                                fullAddress: data.fullAddress || "",
                                latitude: data.coordinates?.[1] ?? null,
                                longitude: data.coordinates?.[0] ?? null,
                              })
                            }
                          />
                          <p className="text-[10px] text-teal-900/90 font-medium flex items-start gap-1.5 leading-snug">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                            {tr("Same as donate-blood search — refine landmark below if needed.")}
                          </p>
                          <div className="bg-white rounded-xl border border-gray-100 p-2.5 sm:p-3 grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-2 text-[11px]">
                            <div>
                              <p className="font-black uppercase text-gray-400">{tr("State")}</p>
                              <p className="font-bold text-gray-900 truncate">{campLoc.state || "—"}</p>
                            </div>
                            <div>
                              <p className="font-black uppercase text-gray-400">{tr("District")}</p>
                              <p className="font-bold text-gray-900 truncate">{campLoc.district || "—"}</p>
                            </div>
                            <div>
                              <p className="font-black uppercase text-gray-400">{tr("City")}</p>
                              <p className="font-bold text-gray-900 truncate">{campLoc.city || "—"}</p>
                            </div>
                            <div>
                              <p className="font-black uppercase text-gray-400">Pin</p>
                              <p className="font-bold text-gray-900 tabular-nums">{campLoc.pincode || "—"}</p>
                            </div>
                            <div className="col-span-2 md:col-span-4">
                              <label htmlFor="camp-village" className="font-black uppercase text-gray-400">
                                {tr("Landmark / area (optional)")}
                              </label>
                              <input
                                id="camp-village"
                                type="text"
                                aria-label={tr("Camp landmark or area")}
                                className="mt-1 w-full h-8 rounded-lg border border-gray-200 bg-white px-2 text-[12px] font-bold text-gray-900"
                                placeholder={tr("e.g. school hall, sector")}
                                value={campLoc.village}
                                onChange={(e) => setCampLoc((prev) => ({ ...prev, village: e.target.value }))}
                              />
                            </div>
                          </div>
                        </div>
    
                        <div className="rounded-xl border border-gray-200 bg-white p-3 sm:p-4">
                          <p className="text-[11px] font-black text-gray-600 mb-0.5">{tr("Assign staff (optional)")}</p>
                          <p className="text-[10px] text-gray-500 mb-2 leading-snug">
                            {tr("Selected people get an in-app notification plus email when they are assigned or when this camp's schedule or venue changes.")}
                          </p>
                          {campAssignableStaff.length === 0 ? (
                            <p className="text-xs text-gray-500 leading-snug">
                              {tr("Link this branch to an organization under Settings and add members there — they will appear here for camp responsibility.")}
                            </p>
                          ) : (
                            <div className="flex flex-wrap gap-x-5 gap-y-2.5">
                              {campAssignableStaff.map((u) => (
                                <label key={u.id} className="flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer select-none">
                                  <Checkbox
                                    checked={campAssignedUserIds.includes(u.id)}
                                    onCheckedChange={(v) =>
                                      setCampAssignedUserIds((prev) =>
                                        v === true ? Array.from(new Set([...prev, u.id])) : prev.filter((x) => x !== u.id)
                                      )
                                    }
                                  />
                                  <span className="leading-tight">
                                    {u.fullName}
                                    <span className="block font-normal text-[10px] text-gray-500">{u.email}</span>
                                  </span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
    
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(10.5rem,26%)] lg:gap-5 lg:items-start">
                          <div className="flex flex-col gap-1 min-w-0">
                            <label htmlFor="camp-description" className="text-[11px] font-black text-gray-600">
                              {tr("Description (optional)")}
                            </label>
                            <textarea
                              id="camp-description"
                              aria-label={tr("Camp description")}
                              rows={4}
                              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-800 resize-y min-h-[5.5rem]"
                              value={campDescription}
                              onChange={(e) => setCampDescription(e.target.value)}
                              placeholder={tr("Notes for staff or donors…")}
                            />
                          </div>
                          <div className="flex flex-col gap-2 min-w-0">
                            <span className="text-[11px] font-black text-gray-600">{tr("Banner (optional)")}</span>
                            {campBannerImageUrl ? (
                              <div className="relative w-full h-24 sm:h-[5.5rem] rounded-xl border border-gray-200 overflow-hidden bg-gray-100 shrink-0">
                                <img
                                  src={sanitizeBannerImageUrl(campBannerImageUrl) ?? campBannerImageUrl}
                                  alt=""
                                  className="w-full h-full object-cover"
                                />
                                <button
                                  type="button"
                                  aria-label={tr("Remove banner image")}
                                  className="absolute top-1 right-1 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/50 text-white shadow-sm backdrop-blur-[2px] hover:bg-black/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
                                  onClick={() => setCampBannerImageUrl("")}
                                >
                                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden />
                                </button>
                              </div>
                            ) : (
                              <CampBannerUploadButton onUploadedUrl={setCampBannerImageUrl} />
                            )}
                          </div>
                        </div>
    
                        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 border-t border-gray-200/70 pt-4">
                          <Button
                            type="button"
                            variant="outline"
                            className="rounded-xl h-11 w-full sm:w-auto px-6 font-black"
                            onClick={() => setCampCreateFormOpen(false)}
                          >
                            {tr("Cancel")}
                          </Button>
                          <Button
                            type="button"
                            className="rounded-xl h-11 w-full sm:w-auto sm:min-w-[10rem] px-6 font-black"
                            onClick={createCamp}
                            disabled={!campTitle || !campStartAt}
                          >
                            {tr("Create camp")}
                          </Button>
                        </div>
                      </div>
                      ) : null}
                    </div>
    
                    {campsLoading ? (
                      <PanelState loading>{tr("Loading camps…")}</PanelState>
                    ) : campsError ? (
                      <PanelState retry={() => fetchCamps(activeBank.id)}>{tr("Could not load camps.")}</PanelState>
                    ) : visibleCamps.length === 0 ? (
                      <PanelState>{upcomingCampsOnly ? tr("No upcoming camps.") : tr("No camps created yet.")}</PanelState>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5 xl:grid-cols-2">
                        {visibleCamps.map((c: any) => (
                          <div
                            key={c.id}
                            className={`rounded-lg border border-slate-200 bg-white p-3 ${
                              normalizeCampBannerVariant(c.bannerVariant) === "B"
                                ? "border-l-[6px] border-l-teal-600"
                                : "border-l-[6px] border-l-red-500"
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                              <div>
                                <p className="text-[10px] font-black uppercase text-gray-400 tracking-wide mb-1">
                                  {tr("Banner:")}{" "}
                                  <span className="text-gray-700">{c.bannerImageUrl ? tr("Uploaded") : tr("Default art")}</span>
                                </p>
                                {activeBank ? (
                                  <p className="text-[10px] font-bold text-teal-800/90 mb-0.5">
                                    {tr("Branch:") + " "}{activeBank.organization} · {activeBank.city}
                                  </p>
                                ) : null}
                                <p className="font-black text-gray-900">{c.title}</p>
                                <p className="text-sm text-gray-600 mt-1">
                                  {c.startAt ? new Date(c.startAt).toLocaleString(locale) : "—"} •{" "}
                                  <span className="font-semibold">{tr(c.status)}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">{c.address || `${c.city}, ${c.district}`}</p>
                                {c.endAt ? (
                                  <p className="text-xs text-gray-500 mt-0.5">
                                    {tr("Ends") + " "}{new Date(c.endAt).toLocaleString(locale)}
                                  </p>
                                ) : null}
                                {Array.isArray(c.assignedStaff) && c.assignedStaff.length ? (
                                  <p className="text-xs font-semibold text-gray-700 mt-1">
                                    {tr("Assigned:")}{" "}
                                    <span className="font-normal text-gray-600">
                                      {c.assignedStaff.map((s: { fullName?: string }) => s.fullName).filter(Boolean).join(", ")}
                                    </span>
                                  </p>
                                ) : null}
                                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                                  <p className="text-xs font-semibold text-gray-800">
                                    {tr("Bags at this drive:")}{" "}
                                    <span className="font-black text-teal-900 tabular-nums">
                                      {typeof c.unitsCollectedCount === "number" ? c.unitsCollectedCount : 0}
                                    </span>
                                  </p>
                                  <Button
                                    type="button"
                                    className="rounded-lg h-8 px-3 text-[11px] font-black"
                                    disabled={c.status === "CANCELLED"}
                                    onClick={() => openCampDriveWorkspace(c)}
                                  >
                                    {tr("Drive workspace")}
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="rounded-lg h-8 px-3 text-[11px] font-black"
                                    disabled={c.status === "CANCELLED"}
                                    onClick={() => {
                                      openUnitQueue({ campId: String(c.id) });
                                    }}
                                  >
                                    {tr("Units tab (filter)")}
                                  </Button>
                                </div>
                                {c.description ? (
                                  <p className="text-xs text-gray-600 mt-1 line-clamp-3">{c.description}</p>
                                ) : null}
                              </div>
    
                              <div className="flex flex-col gap-2 shrink-0">
                                <Button variant="outline" className="rounded-xl" onClick={() => openCampEdit(c)}>
                                  {tr("Edit")}
                                </Button>
                                {c.status !== "COMPLETED" && (
                                  <Button variant="outline" className="rounded-xl" onClick={() => updateCampStatus(c.id, "COMPLETED")}>
                                    {tr("Mark completed")}
                                  </Button>
                                )}
                                {c.status !== "CANCELLED" && (
                                  <Button variant="outline" className="rounded-xl" onClick={() => updateCampStatus(c.id, "CANCELLED")}>
                                    {tr("Cancel")}
                                  </Button>
                                )}
                                {c.status !== "SCHEDULED" && (
                                  <Button variant="outline" className="rounded-xl" onClick={() => updateCampStatus(c.id, "SCHEDULED")}>
                                    {tr("Reschedule")}
                                  </Button>
                                )}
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
