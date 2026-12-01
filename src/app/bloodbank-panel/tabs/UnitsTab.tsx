"use client";

import { usePanelLocale, usePanelText } from "@/lib/bloodbank-panel-text";

import { PanelState } from "@/components/custom/bloodbank-panel/PanelState";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UnitReleaseDetails } from "@/components/custom/bloodbank-panel/UnitReleaseDetails";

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
import BarcodeScanButton from "@/components/custom/bloodbank-panel/BarcodeScanButton";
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

export function UnitsTab() {
  const tr = usePanelText();
  const locale = usePanelLocale();
  const panel = useBloodBankPanel();
  if (panel.tab !== "units") return null;
  const {
    RADIUS_OPTIONS,
    UNIT_DONOR_POOL,
    activeBank,
    camps,
    campsForUnitPicker,
    createUnit,
    displayedUnits,
    donors,
    handleUnitStatusClick,
    highlightUnitId,
    openDonorDetail,
    openUnitQueue,
    fetchUnits,
    openLinkDonorDialog,
    openReceiptPrint,
    openWalkinDialog,
    setUnitBarcode,
    setUnitBloodGroup,
    setUnitDonorPick,
    setUnitDonorPool,
    setUnitDonorQuery,
    setUnitDonorSearchKm,
    setUnitDonorSuggestions,
    setUnitExpiry,
    setUnitFiltersExpanded,
    setUnitListBloodGroup,
    setUnitListCampId,
    setUnitListExpiryFilter,
    setUnitListSearch,
    setUnitListStatus,
    tab,
    unitBarcode,
    unitBloodGroup,
    unitCardTheme,
    unitDonorPick,
    unitDonorPool,
    unitDonorQuery,
    unitDonorQueryDebounced,
    unitDonorSearchKm,
    unitDonorSearchLoading,
    unitDonorSuggestions,
    unitExpiry,
    unitFiltersExpanded,
    unitListBloodGroup,
    unitListCampId,
    unitListExpiryFilter,
    unitListSearch,
    unitListStatus,
    unitStatusActionLabel,
    units,
    unitsLoading,
    unitsError,
    unitListBarcode,
    unitListPendingTest,
    unitListIssueable,
    updateUnitStatus,
  } = panel;
  return (
    <div className="w-full animate-in fade-in duration-500">
                {!activeBank ? (
                  <p className="text-gray-600">{tr("Please register a blood bank first.")}</p>
                ) : (
                  <>
                    <details key={`${unitListBarcode}:${unitListPendingTest}:${unitListIssueable}:${unitListStatus}:${unitListExpiryFilter}`} className="mb-3 rounded-lg border border-slate-200 bg-white">
                      <summary className="cursor-pointer px-3 py-2.5 text-sm font-semibold">{tr("Record new bag")}</summary>
                      <div className="space-y-3 border-t border-slate-100 p-3">
    
                      <PanelStepSection step={1} title={tr("Donor")} required>
                        <p className="text-xs text-gray-600">
                          {tr("Search 2+ characters (same district). Not listed?")}{" "}
                          <button
                            type="button"
                            className="font-bold text-primary hover:underline underline-offset-2"
                            onClick={openWalkinDialog}
                          >
                            {tr("Walk‑in donor")}
                          </button>
                        </p>
                        {!unitDonorPick ? (
                          <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                            {tr("Select or save a donor before bag details.")}
                          </p>
                        ) : null}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap gap-2 items-end">
                        <div className="flex flex-col gap-1 flex-1 w-full sm:w-auto ">
                          <label htmlFor="unit-donor-search" className="text-[11px] font-black text-gray-600">
                            {tr("Find donor")}
                          </label>
                          <input
                            id="unit-donor-search"
                            aria-label={tr("Search donors for unit")}
                            className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                            value={unitDonorQuery}
                            onChange={(e) => setUnitDonorQuery(e.target.value)}
                            placeholder={tr("Name, email, mobile, username…")}
                            autoComplete="off"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[11px] font-black text-gray-600">{tr("Who to show")}</label>
                          <select
                            aria-label={tr("Donor pool filter")}
                            className="h-10 w-full sm:w-auto rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                            value={unitDonorPool}
                            onChange={(e) => setUnitDonorPool(e.target.value as "all" | "ready" | "soon")}
                          >
                            {UNIT_DONOR_POOL.map((o) => (
                              <option key={o.value} value={o.value}>
                                {tr(o.label)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[11px] font-black text-gray-600">{tr("Distance")}</label>
                          <select
                            aria-label={tr("Max km from branch for donor search")}
                            className="h-10 w-full sm:w-auto rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                            value={unitDonorSearchKm}
                            onChange={(e) => setUnitDonorSearchKm(e.target.value)}
                          >
                            {RADIUS_OPTIONS.map((o) => (
                              <option key={o.value || "none"} value={o.value}>
                                {tr(o.label)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[11px] font-black text-gray-600">{tr("Not in list?")}</label>
                          <Button type="button" variant="outline" className="rounded-xl h-10 whitespace-nowrap" onClick={openWalkinDialog}>
                            {tr("Walk‑in donor")}
                          </Button>
                        </div>
                      </div>
    
                      {unitDonorSearchLoading ? (
                        <p className="text-xs text-gray-500">{tr("Searching…")}</p>
                      ) : null}
    
                      {unitDonorSuggestions.length > 0 ? (
                        <ul className="max-h-48 overflow-y-auto rounded-xl border border-gray-200 bg-white divide-y divide-gray-100 text-sm shadow-sm">
                          {unitDonorSuggestions.map((d: any) => (
                            <li key={d.id}>
                              <button
                                type="button"
                                className="w-full text-left px-3 py-2.5 hover:bg-red-50 transition-colors"
                                onClick={() => {
                                  setUnitDonorPick({
                                    id: d.id,
                                    fullName: d.fullName,
                                    bloodGroup: d.bloodGroup,
                                    isAvailable: d.isAvailable,
                                    intervalEligible: d.intervalEligible,
                                    coolingOffUntil: d.coolingOffUntil ?? null,
                                  });
                                  if (d.bloodGroup) setUnitBloodGroup(d.bloodGroup);
                                  setUnitDonorSuggestions([]);
                                  setUnitDonorQuery("");
                                }}
                              >
                                <span className="font-bold text-gray-900">{d.fullName}</span>
                                <span className="text-gray-600">
                                  {" "}
                                  · {d.bloodGroup} · {d.mobileNo}
                                  {d.registryUserName ? (
                                    <span className="text-gray-500"> · @{d.registryUserName}</span>
                                  ) : null}
                                  {typeof d.distanceKm === "number" ? (
                                    <span className="text-gray-500"> · ~{d.distanceKm}{" " + tr("km")}</span>
                                  ) : null}
                                  {d.coolingOffUntil ? (
                                    <span className="text-amber-800">{" " + tr("· eligible from") + " "}{d.coolingOffUntil}</span>
                                  ) : null}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : unitDonorQueryDebounced.length >= 2 && !unitDonorSearchLoading ? (
                        <p className="text-xs text-gray-500">
                          {tr("No registry matches — use") + " "}<span className="font-semibold">{tr("Walk‑in donor")}</span>{" " + tr("to add a profile.")}
                        </p>
                      ) : null}
    
                      {unitDonorPick ? (
                        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-sm">
                          <span className="font-black text-emerald-950">{tr("Linked:")}</span>
                          <button
                            type="button"
                            aria-label={tr("View donor {0}", [unitDonorPick.fullName])}
                            className="font-bold text-primary hover:underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                            onClick={() => openDonorDetail(unitDonorPick.id)}
                          >
                            {unitDonorPick.fullName}
                          </button>
                          {unitDonorPick.isAvailable === false || unitDonorPick.intervalEligible === false ? (
                            <span className="inline-flex rounded-lg bg-amber-50 text-amber-900 border border-amber-100 px-2 py-0.5 text-[11px] font-black">
                              {tr("Not ready")}
                              {unitDonorPick.intervalEligible === false && unitDonorPick.coolingOffUntil
                                ? tr(" (until {0})", [unitDonorPick.coolingOffUntil])
                                : ""}
                            </span>
                          ) : null}
                          <Button type="button" variant="outline" className="rounded-lg h-8 text-xs" onClick={() => setUnitDonorPick(null)}>
                            {tr("Clear")}
                          </Button>
                        </div>
                      ) : null}
                      </PanelStepSection>
    
                      <PanelStepSection step={2} title={tr("Bag details")} disabled={!unitDonorPick}>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:flex lg:flex-wrap lg:items-end">
                          <div className="flex flex-col gap-1 min-w-0">
                            <label className="text-[11px] font-black text-gray-600">{tr("Blood group")}</label>
                            <select
                              aria-label={tr("Select unit blood group")}
                              className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                              value={unitBloodGroup}
                              onChange={(e) => setUnitBloodGroup(e.target.value)}
                              disabled={!unitDonorPick}
                            >
                              {["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"].map((bg) => (
                                <option key={bg} value={bg}>
                                  {bg}
                                </option>
                              ))}
                            </select>
                          </div>
                        <div className="flex flex-col gap-1 min-w-0 sm:col-span-2 lg:col-span-1">
                          <label className="text-[11px] font-black text-gray-600">{tr("Barcode (optional)")}</label>
                          <div className="flex gap-2">
                            <input
                              aria-label={tr("Barcode")}
                              className="h-10 flex-1 min-w-0 rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                              value={unitBarcode}
                              onChange={(e) => setUnitBarcode(e.target.value)}
                              placeholder="e.g. BJ-000123"
                              disabled={!unitDonorPick}
                            />
                            <BarcodeScanButton
                              disabled={!unitDonorPick}
                              onScan={(v) => setUnitBarcode(v)}
                              className="rounded-xl h-10 shrink-0"
                            />
                          </div>
                        </div>
                          <div className="flex flex-col gap-1 min-w-0">
                            <label className="text-[11px] font-black text-gray-600">{tr("Expiry (optional)")}</label>
                            <input
                              type="date"
                              aria-label={tr("Expiry date")}
                              className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                              value={unitExpiry}
                              onChange={(e) => setUnitExpiry(e.target.value)}
                              disabled={!unitDonorPick}
                            />
                          </div>
                        </div>
                      </PanelStepSection>
    
                      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 pt-1">
                        <Button
                          className="rounded-xl h-11 w-full sm:w-auto sm:min-w-[9rem] font-semibold order-1 sm:order-2"
                          disabled={!unitDonorPick}
                          onClick={createUnit}
                        >
                          {tr("Add unit")}
                        </Button>
                      </div>
                      </div>
                    </details>

                    {(unitListBarcode || unitListPendingTest || unitListIssueable) && (
                      <div className="mb-2 flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5">
                        <p className="min-w-0 break-all text-sm text-slate-700">{unitListBarcode ? tr("Barcode {0}", [unitListBarcode]) : unitListPendingTest ? tr("Pending test results") : tr("Bags ready to issue")}</p>
                        <Button type="button" size="sm" variant="ghost" className="h-7 shrink-0 px-2" onClick={() => openUnitQueue()}>{tr("Clear")}</Button>
                      </div>
                    )}
    
                    <div className="mb-3">
                      <label htmlFor="unit-list-search" className="text-[11px] font-black text-gray-600">
                        {tr("Search units")}
                      </label>
                      <input
                        id="unit-list-search"
                        aria-label={tr("Search units by barcode donor or status")}
                        className="mt-1 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                        value={unitListSearch}
                        onChange={(e) => setUnitListSearch(e.target.value)}
                        placeholder={tr("Barcode, donor name, group, status…")}
                      />
                    </div>
    
                    <PanelMobileFilters
                      expanded={unitFiltersExpanded}
                      onExpandedChange={setUnitFiltersExpanded}
                      active={
                        !!(unitListStatus ||
                          unitListBloodGroup ||
                          unitListExpiryFilter !== "all" ||
                          unitListCampId ||
                          unitListSearch.trim())
                      }
                    >
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="text-[11px] font-black text-gray-600">{tr("Filter status")}</label>
                        <select
                          aria-label={tr("Filter units by status")}
                          className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                          value={unitListStatus}
                          onChange={(e) => setUnitListStatus(e.target.value)}
                        >
                          <option value="">{tr("All")}</option>
                          {["COLLECTED", "TESTING", "AVAILABLE", "ISSUED", "DISCARDED"].map((s) => (
                            <option key={s} value={s}>
                              {tr(s)}
                            </option>
                          ))}
                        </select>
                      </div>
    
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="text-[11px] font-black text-gray-600">{tr("Filter group")}</label>
                        <select
                          aria-label={tr("Filter units by blood group")}
                          className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                          value={unitListBloodGroup}
                          onChange={(e) => setUnitListBloodGroup(e.target.value)}
                        >
                          <option value="">{tr("All")}</option>
                          {["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"].map((bg) => (
                            <option key={bg} value={bg}>
                              {bg}
                            </option>
                          ))}
                        </select>
                      </div>
    
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="text-[11px] font-black text-gray-600">{tr("Expiry")}</label>
                        <select
                          aria-label={tr("Filter units by expiry")}
                          className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                          value={unitListExpiryFilter}
                          onChange={(e) => setUnitListExpiryFilter(e.target.value as any)}
                        >
                          <option value="all">{tr("All")}</option>
                          <option value="notExpired">{tr("Not expired")}</option>
                          <option value="expired">{tr("Expired")}</option>
                          <option value="soon">{tr("Expires in the next 7 days")}</option>
                        </select>
                      </div>
    
                      <div className="flex flex-col gap-1 min-w-0 col-span-2 sm:col-span-1">
                        <label className="text-[11px] font-black text-gray-600">{tr("Camp drive")}</label>
                        <select
                          aria-label={tr("Filter units by camp")}
                          className="h-10 w-full lg:max-w-[280px] rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                          value={unitListCampId}
                          onChange={(e) => setUnitListCampId(e.target.value)}
                        >
                          <option value="">{tr("All units")}</option>
                          <option value="__branch_only">{tr("Branch only (no camp)")}</option>
                          {campsForUnitPicker.map((c: any) => (
                            <option key={`camp-flt-${c.id}`} value={c.id}>
                              {c.title?.slice(0, 36)}
                              {c.title?.length > 36 ? "…" : ""}
                            </option>
                          ))}
                        </select>
                      </div>
    
                      {(unitListStatus ||
                        unitListBloodGroup ||
                        unitListExpiryFilter !== "all" ||
                        unitListCampId) && (
                        <Button
                          type="button"
                          variant="outline"
                          className="rounded-xl h-10 w-full col-span-2 sm:col-span-4 lg:col-span-1 lg:w-auto"
                          onClick={() => openUnitQueue()}
                        >
                          {tr("Clear filters")}
                        </Button>
                      )}
                    </PanelMobileFilters>
    
                    {unitsLoading ? (
                      <PanelState loading>{tr("Loading bags…")}</PanelState>
                    ) : unitsError ? (
                      <PanelState retry={() => fetchUnits(activeBank.id)}>{tr("Could not load bags.")}</PanelState>
                    ) : displayedUnits.length === 0 ? (
                      <PanelState>{unitListBarcode ? tr("No bag with this barcode was found in the selected branch.") : tr("No bags match these filters.")}</PanelState>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5 xl:grid-cols-2">
                        {displayedUnits.map((u: any) => (
                          (() => {
                            const theme = unitCardTheme(u.status);
                            const expiry = u.expiryDate ? new Date(u.expiryDate) : null;
                            const isDiscarded = u.status === "DISCARDED";
                            const isExpired =
                              !isDiscarded &&
                              !!expiry &&
                              expiry.getTime() < Date.now() &&
                              u.status !== "ISSUED";
                            const missingDonor =
                              !u.donorId && !u.donorName && u.status !== "ISSUED" && u.status !== "DISCARDED";
                            return (
                              <div
                                key={u.id}
                                id={`unit-card-${u.id}`}
                                className={[
                                  "rounded-2xl border p-4 relative overflow-hidden transition-shadow duration-500",
                                  theme.card,
                                  isExpired ? "ring-2 ring-rose-400/70 ring-offset-2 ring-offset-white" : "",
                                  highlightUnitId === u.id ? "ring-2 ring-primary ring-offset-2 ring-offset-white shadow-lg" : "",
                                ].join(" ")}
                              >
                            {theme.stripe ? (
                              <div
                                className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[repeating-linear-gradient(-45deg,#475569_0,#475569_1px,transparent_1px,transparent_11px)]"
                                aria-hidden
                              />
                            ) : null}
                            <div className="flex flex-col sm:flex-row items-start justify-between gap-4 relative z-[1]">
                              <div className={isDiscarded ? "text-slate-600" : ""}>
                                <p className={["font-black", isDiscarded ? "text-slate-800" : "text-gray-900"].join(" ")}>
                                  {tr("Unit")}{" "}
                                  <span className="ml-2 inline-flex rounded-lg bg-red-50 text-primary border border-red-100 px-2 py-0.5 text-[11px] font-black">
                                    {u.bloodGroup}
                                  </span>
                                  <span
                                    className={[
                                      "ml-2 inline-flex rounded-lg border px-2 py-0.5 text-[11px] font-black uppercase tracking-wide",
                                      theme.statusBadge,
                                    ].join(" ")}
                                  >
                                    {tr(u.status)}
                                  </span>
                                  <span
                                    className={[
                                      "ml-2 inline-flex rounded-lg px-2 py-0.5 text-[10px] font-black border",
                                      isDiscarded ? "bg-zinc-200/90 text-zinc-800 border-zinc-400" : "bg-white/70 text-gray-700 border-gray-200",
                                    ].join(" ")}
                                  >
                                    {theme.ribbon}
                                  </span>
                                  {isExpired ? (
                                    <span className="ml-2 inline-flex rounded-lg bg-rose-100 text-rose-900 border border-rose-200 px-2 py-0.5 text-[11px] font-black">
                                      {tr("EXPIRED")}
                                    </span>
                                  ) : null}
                                </p>
                                {u.camp?.title ? (
                                  <p className="text-[11px] font-black text-teal-900 mt-1">
                                    {tr("Camp drive:") + " "}<span className="font-semibold">{u.camp.title}</span>
                                    {u.camp.startAt ? (
                                      <span className="font-normal text-gray-600">
                                        {" "}
                                        · {new Date(u.camp.startAt).toLocaleDateString(locale)}
                                      </span>
                                    ) : null}
                                  </p>
                                ) : (
                                  <p className="text-[11px] text-gray-400 mt-1">{tr("Camp drive: Branch / not tagged")}</p>
                                )}
                                {missingDonor ? (
                                  <div className="mt-2 flex flex-wrap items-center gap-2">
                                    <span className="inline-flex rounded-lg bg-amber-50 text-amber-950 border border-amber-200 px-2 py-0.5 text-[11px] font-black">
                                      {tr("No donor on file")}
                                    </span>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="rounded-lg h-8 text-xs font-bold"
                                      onClick={() => openLinkDonorDialog(u)}
                                    >
                                      {tr("Link donor")}
                                    </Button>
                                  </div>
                                ) : (u.donorName || u.donorId) ? (
                                  <p className="text-sm text-gray-600 mt-1">
                                    {tr("Donor:")}{" "}
                                    {u.donorId ? (
                                      <button
                                        type="button"
                                        className="font-semibold text-primary hover:underline decoration-primary underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                                        aria-label={tr("View donor {0}", [u.donorName || u.donorId])}
                                        onClick={() => openDonorDetail(u.donorId)}
                                      >
                                        {u.donorName || u.donorId}
                                      </button>
                                    ) : (
                                      <span className="font-semibold">{u.donorName}</span>
                                    )}
                                  </p>
                                ) : null}
                                <p className="text-sm text-gray-600 mt-1">
                                  {tr("Barcode:") + " "}<span className="font-semibold">{u.barcode || "—"}</span>
                                </p>
                                {(u.status === "ISSUED" || u.issuedTo) && (
                                  <div className="text-sm text-emerald-800 mt-1 font-semibold space-y-0.5">
                                    <p>
                                      {tr("Issued to:")}{" "}
                                      <span className="font-bold">
                                        {u.issuedTo || u.bloodRequest?.patientName || "—"}
                                      </span>
                                    </p>
                                    {u.bloodIssueReceipt?.receiptNumber ? (
                                      <p className="text-xs">
                                        {tr("Receipt:")}{" "}
                                        <button
                                          type="button"
                                          className="font-bold text-primary hover:underline underline-offset-2"
                                          onClick={() => openReceiptPrint(u.bloodIssueReceipt.id)}
                                        >
                                          {u.bloodIssueReceipt.receiptNumber}
                                        </button>
                                        {u.bloodIssueReceipt.collectorName ? (
                                          <span className="text-gray-600 font-normal">
                                            {" "}
                                            {tr("• Collector:") + " "}{u.bloodIssueReceipt.collectorName}
                                            {u.bloodIssueReceipt.collectorMobile
                                              ? ` (${u.bloodIssueReceipt.collectorMobile})`
                                              : ""}
                                          </span>
                                        ) : null}
                                      </p>
                                    ) : null}
                                    {u.issuedAt ? (
                                      <p className="text-xs font-normal text-gray-500">
                                        {new Date(u.issuedAt).toLocaleString(locale)}
                                      </p>
                                    ) : null}
                                  </div>
                                )}
                                <p className="text-xs text-gray-500 mt-1">
                                  {tr("Collected:")}{" "}
                                  <span className="font-semibold">
                                    {u.collectedAt ? new Date(u.collectedAt).toLocaleString(locale) : "—"}
                                  </span>
                                  {u.expiryDate && (
                                    <>
                                      {" "}
                                      {tr("• Expiry:")}{" "}
                                      <span className={["font-semibold", isExpired ? "text-rose-900" : ""].join(" ")}>
                                        {new Date(u.expiryDate).toLocaleDateString(locale)}
                                      </span>
                                    </>
                                  )}
                                </p>
                                {u.updatedByUser?.fullName && (
                                  <p className="mt-1 text-xs text-slate-600">
                                    {tr("Updated by") + " "}{u.updatedByUser.fullName} · {new Date(u.updatedAt).toLocaleString(locale)}
                                  </p>
                                )}
                                {u.status !== "ISSUED" && u.status !== "DISCARDED" && (
                                  <UnitReleaseDetails
                                    key={u.updatedAt}
                                    testStatus={u.testStatus}
                                    expiryDate={u.expiryDate}
                                    onSave={(details) => updateUnitStatus(u.id, u.status, details)}
                                  />
                                )}
                              </div>
    
                              <div className="flex flex-col gap-2 items-stretch w-full sm:w-auto ">
                                {(isKnownBloodUnitStatus(u.status)
                                  ? ALLOWED_NEXT_BLOOD_UNIT_STATUSES[u.status as BloodUnitLifecycleStatus]
                                  : []
                                ).map((ns) => (
                                  <Button
                                    key={ns}
                                    variant="outline"
                                    className="rounded-xl"
                                    type="button"
                                    onClick={() => handleUnitStatusClick(u, ns)}
                                  >
                                    {unitStatusActionLabel(ns)}
                                  </Button>
                                ))}
                                {isKnownBloodUnitStatus(u.status) &&
                                  ALLOWED_NEXT_BLOOD_UNIT_STATUSES[u.status as BloodUnitLifecycleStatus].length === 0 && (
                                    <p className="text-[11px] font-bold text-gray-500 leading-snug px-1">
                                      {u.status === "ISSUED"
                                        ? tr("Issued — no further changes.")
                                        : tr("Discarded — no further changes.")}
                                    </p>
                                  )}
                              </div>
                            </div>
                              </div>
                            );
                          })()
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
  );
}
