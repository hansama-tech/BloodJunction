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

export function SettingsTab() {
  const tr = usePanelText();
  const panel = useBloodBankPanel();
  if (panel.tab !== "settings") return null;
  const {
    activeBank,
    addStaffMember,
    createOrganization,
    linkBranchToOrg,
    newOrgName,
    orgs,
    savePublicSlug,
    saveReceiptSettings,
    setNewOrgName,
    setSettingsOrgId,
    setSettingsReceiptLang,
    setSettingsReceiptPrintLayout,
    setSettingsSlug,
    setStaffEmail,
    setStaffRole,
    settingsBusy,
    organizationsError,
    fetchOrganizations,
    staffLoading,
    staffError,
    loadStaff,
    settingsOrgId,
    settingsReceiptLang,
    settingsReceiptLangSaving,
    settingsReceiptPrintLayout,
    settingsSlug,
    settingsSlugSaving,
    staffEmail,
    staffList,
    staffRole,
    userId,
  } = panel;
  return (
    <div className="grid min-w-0 gap-3">
                {settingsBusy && <PanelState loading>{tr("Loading organizations…")}</PanelState>}
                {organizationsError && <PanelState retry={fetchOrganizations}>{tr("Could not load organizations.")}</PanelState>}
                <section className="min-w-0 space-y-2.5 rounded-lg border border-slate-200 bg-white p-3">
                  <h3 className="text-sm font-semibold text-slate-950">{tr("Public page URL")}</h3>
                  {!activeBank ? (
                    <p className="text-sm text-gray-600">{tr("Select a branch above to set its friendly URL.")}</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600">
                        {tr("Share a readable link for") + " "}<span className="font-bold">{activeBank.organization}</span>{tr(". Example:")}{" "}
                        <span className="font-mono text-xs">/blood-bank/red-cross-ahmedabad</span>
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                        <div className="flex flex-col gap-1 w-full sm:flex-1 min-w-0">
                          <label htmlFor="branch-slug" className="text-[11px] font-black text-gray-600">
                            {tr("Friendly name")}
                          </label>
                          <div className="flex h-11 rounded-xl border border-gray-200 overflow-hidden bg-gray-50">
                            <span className="px-3 flex items-center text-xs font-semibold text-gray-500 shrink-0">/blood-bank/</span>
                            <input
                              id="branch-slug"
                              className="min-w-0 flex-1 h-full px-3 text-sm font-bold text-gray-800 bg-white border-0 outline-none focus:ring-2 focus:ring-primary/20"
                              value={settingsSlug}
                              onChange={(e) => setSettingsSlug(e.target.value)}
                              placeholder={tr("red-cross-ahmedabad")}
                            />
                          </div>
                        </div>
                        <Button className="rounded-xl h-11 w-full sm:w-auto shrink-0" onClick={savePublicSlug} disabled={settingsSlugSaving}>
                          {settingsSlugSaving ? tr("Saving…") : tr("Save URL")}
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500">
                        {tr("Letters, numbers, hyphens only. Leave empty to use the default ID link.")}{" "}
                        <Link
                          href={bloodBankPublicPath(activeBank)}
                          target="_blank"
                          className="text-primary font-semibold underline"
                        >
                          {tr("Open public page")}
                        </Link>
                      </p>
                    </>
                  )}
                </section>
    
                <section className="min-w-0 space-y-2.5 rounded-lg border border-slate-200 bg-white p-3">
                  <h3 className="text-lg font-black text-gray-900">{tr("Issue receipt defaults")}</h3>
                  {!activeBank ? (
                    <p className="text-sm text-gray-600">{tr("Select a branch above.")}</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600">
                        {tr("Default language and print layout for blood issue receipts. You can override both when printing each receipt.")}
                      </p>
                      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:items-end">
                        <div className="flex flex-col gap-1 w-full sm:w-auto min-w-0">
                          <label htmlFor="settings-receipt-lang" className="text-[11px] font-black text-gray-600">
                            {tr("Receipt language")}
                          </label>
                          <ReceiptLangSelect
                            id="settings-receipt-lang"
                            value={settingsReceiptLang}
                            onChange={setSettingsReceiptLang}
                          />
                        </div>
                        <div className="flex flex-col gap-1 w-full sm:w-auto min-w-0">
                          <label htmlFor="settings-receipt-layout" className="text-[11px] font-black text-gray-600">
                            {tr("Print layout")}
                          </label>
                          <ReceiptLayoutSelect
                            id="settings-receipt-layout"
                            value={settingsReceiptPrintLayout}
                            onChange={setSettingsReceiptPrintLayout}
                          />
                        </div>
                        <Button
                          className="rounded-xl h-11 w-full sm:w-auto shrink-0"
                          onClick={saveReceiptSettings}
                          disabled={settingsReceiptLangSaving}
                        >
                          {settingsReceiptLangSaving ? tr("Saving…") : tr("Save defaults")}
                        </Button>
                      </div>
                    </>
                  )}
                </section>
    
                <section className="space-y-4 border-t border-gray-100 pt-10">
                  <h3 className="text-lg font-black text-gray-900">{tr("Organizations (multi-branch)")}</h3>
                  <p className="text-sm text-gray-600">
                    {tr("Create an organization, link branches you registered, then invite staff — they'll access all branches linked to that org.") + " "}<span className="font-semibold text-gray-800">{tr("Both branches must use the same organization")}</span>{" " + tr("to show as \"Other branches\" on each public page.")}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                    <input
                      aria-label={tr("New organization name")}
                      className="h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-800 w-full sm:flex-1 min-w-0"
                      value={newOrgName}
                      onChange={(e) => setNewOrgName(e.target.value)}
                      placeholder={tr("e.g. City Health Blood Network")}
                    />
                    <Button className="rounded-xl h-11 w-full sm:w-auto shrink-0" onClick={createOrganization}>
                      {tr("Create organization")}
                    </Button>
                  </div>
                  {orgs.length > 0 ? (
                    <ul className="text-sm text-gray-700 font-medium space-y-1">
                      {orgs.map((o: any) => (
                        <li key={o.id} className="rounded-xl border border-gray-100 px-4 py-2 bg-gray-50">
                          {o.name}
                          <span className="text-xs text-gray-400 ml-2">({o.id.slice(-6)})</span>
                        </li>
                      ))}
                    </ul>
                  ) : !settingsBusy && !organizationsError ? (
                    <p className="text-sm text-gray-500">{tr("No organizations yet.")}</p>
                  ) : null}
                </section>
    
                <section className="space-y-4 border-t border-gray-100 pt-10">
                  <h3 className="text-lg font-black text-gray-900">{tr("Invite staff")}</h3>
                  <p className="text-sm text-gray-600">
                    {tr("User must already be registered with the email. Assign MANAGER or STAFF role.")}
                  </p>
                  {orgs.length > 0 ? (
                    <>
                      <div className="flex flex-wrap gap-2 items-end">
                        <div className="flex flex-col gap-1">
                          <label htmlFor="org-staff-select" className="text-[11px] font-black text-gray-600">
                            {tr("Organization")}
                          </label>
                          <select
                            id="org-staff-select"
                            aria-label={tr("Organization for staff")}
                            className="h-11 rounded-xl border border-gray-200 px-3 text-sm font-bold"
                            value={settingsOrgId}
                            onChange={(e) => setSettingsOrgId(e.target.value)}
                          >
                            {orgs.map((o: any) => (
                              <option key={o.id} value={o.id}>
                                {o.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <input
                          aria-label={tr("Staff email")}
                          type="email"
                          className="h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold w-full sm:w-auto "
                          value={staffEmail}
                          onChange={(e) => setStaffEmail(e.target.value)}
                          placeholder="staff@example.com"
                        />
                        <select
                          aria-label={tr("Staff role")}
                          className="h-11 rounded-xl border border-gray-200 px-3 text-sm font-bold"
                          value={staffRole}
                          onChange={(e) => setStaffRole(e.target.value)}
                        >
                          <option value="STAFF">{tr("STAFF")}</option>
                          <option value="MANAGER">{tr("MANAGER")}</option>
                        </select>
                        <Button className="rounded-xl" onClick={addStaffMember}>
                          {tr("Invite")}
                        </Button>
                      </div>
                      {staffLoading ? (
                        <PanelState loading>{tr("Loading staff…")}</PanelState>
                      ) : staffError ? (
                        <PanelState retry={() => loadStaff(settingsOrgId)}>{tr("Could not load staff.")}</PanelState>
                      ) : staffList.length > 0 ? (
                        <ul className="text-sm space-y-2 mt-4">
                          {staffList.map((s: any) => (
                            <li key={s.id} className="flex flex-wrap justify-between gap-1.5 rounded-md border border-slate-200 px-2.5 py-2">
                              <span>
                                {s.user?.fullName || s.user?.email}{" "}
                                <span className="break-all text-slate-600">{s.user?.email}</span>
                              </span>
                              <span className="font-black text-primary">{tr(s.role)}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-gray-500">{tr("No staff loaded for this organization.")}</p>
                      )}
                    </>
                  ) : !settingsBusy && !organizationsError ? (
                    <p className="text-sm text-gray-500">{tr("Create an organization first.")}</p>
                  ) : null}
                </section>
    
                <section className="space-y-4 border-t border-gray-100 pt-10">
                  <h3 className="text-lg font-black text-gray-900">{tr("Link active branch to organization")}</h3>
                  {!activeBank ? (
                    <p className="text-sm text-gray-600">{tr("Switch to a branch you can manage.")}</p>
                  ) : activeBank.userId !== userId ? (
                    <p className="text-sm text-gray-600">{tr("Only the person who registered this branch can link it to an org.")}</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600">
                        {tr("Current branch:") + " "}<span className="font-bold">{activeBank.organization}</span>
                        {activeBank.organizationId && (
                          <span className="ml-2 text-xs text-green-700 font-semibold">
                            {tr("Already linked (")}{String(activeBank.organizationId).slice(-6)})
                          </span>
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2 items-center">
                        <label htmlFor="link-org-select" className="sr-only">
                          {tr("Link branch to organization")}
                        </label>
                        <select
                          id="link-org-select"
                          aria-label={tr("Link branch to organization")}
                          className="h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold w-full sm:w-auto "
                          value={activeBank.organizationId || ""}
                          onChange={(e) => linkBranchToOrg(e.target.value === "" ? null : e.target.value)}
                        >
                          <option value="">{tr("Not linked")}</option>
                          {orgs.map((o: any) => (
                            <option key={o.id} value={o.id}>
                              {o.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {orgs.length === 0 && (
                        <p className="text-xs text-gray-500">{tr("Create an organization above, then return here.")}</p>
                      )}
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                        {tr("Repeat for each branch: switch branch in the header dropdown, then select the same organization here (e.g. link both Hani and Hansama to one org).")}
                      </p>
                    </>
                  )}
                </section>
              </div>
  );
}
