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

export function SettingsTab() {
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
    <div className="w-full space-y-10 animate-in fade-in duration-500">
                {settingsBusy && <p className="text-gray-600">Loading...</p>}
                <section className="space-y-4">
                  <h3 className="text-lg font-black text-gray-900">Public page URL</h3>
                  {!activeBank ? (
                    <p className="text-sm text-gray-600">Select a branch above to set its friendly URL.</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600">
                        Share a readable link for <span className="font-bold">{activeBank.organization}</span>. Example:{" "}
                        <span className="font-mono text-xs">/blood-bank/red-cross-ahmedabad</span>
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                        <div className="flex flex-col gap-1 w-full sm:flex-1 min-w-0">
                          <label htmlFor="branch-slug" className="text-[11px] font-black text-gray-600">
                            Friendly name
                          </label>
                          <div className="flex h-11 rounded-xl border border-gray-200 overflow-hidden bg-gray-50">
                            <span className="px-3 flex items-center text-xs font-semibold text-gray-500 shrink-0">/blood-bank/</span>
                            <input
                              id="branch-slug"
                              className="flex-1 h-full px-3 text-sm font-bold text-gray-800 bg-white border-0 outline-none focus:ring-2 focus:ring-primary/20"
                              value={settingsSlug}
                              onChange={(e) => setSettingsSlug(e.target.value)}
                              placeholder="red-cross-ahmedabad"
                            />
                          </div>
                        </div>
                        <Button className="rounded-xl h-11 w-full sm:w-auto shrink-0" onClick={savePublicSlug} disabled={settingsSlugSaving}>
                          {settingsSlugSaving ? "Saving…" : "Save URL"}
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500">
                        Letters, numbers, hyphens only. Leave empty to use the default ID link.{" "}
                        <Link
                          href={bloodBankPublicPath(activeBank)}
                          target="_blank"
                          className="text-primary font-semibold underline"
                        >
                          Open public page
                        </Link>
                      </p>
                    </>
                  )}
                </section>
    
                <section className="space-y-4 border-t border-gray-100 pt-10">
                  <h3 className="text-lg font-black text-gray-900">Issue receipt defaults</h3>
                  {!activeBank ? (
                    <p className="text-sm text-gray-600">Select a branch above.</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600">
                        Default language and print layout for blood issue receipts. You can override both when printing each
                        receipt.
                      </p>
                      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:items-end">
                        <div className="flex flex-col gap-1 w-full sm:w-auto min-w-0">
                          <label htmlFor="settings-receipt-lang" className="text-[11px] font-black text-gray-600">
                            Receipt language
                          </label>
                          <ReceiptLangSelect
                            id="settings-receipt-lang"
                            value={settingsReceiptLang}
                            onChange={setSettingsReceiptLang}
                          />
                        </div>
                        <div className="flex flex-col gap-1 w-full sm:w-auto min-w-0">
                          <label htmlFor="settings-receipt-layout" className="text-[11px] font-black text-gray-600">
                            Print layout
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
                          {settingsReceiptLangSaving ? "Saving…" : "Save defaults"}
                        </Button>
                      </div>
                    </>
                  )}
                </section>
    
                <section className="space-y-4 border-t border-gray-100 pt-10">
                  <h3 className="text-lg font-black text-gray-900">Organizations (multi-branch)</h3>
                  <p className="text-sm text-gray-600">
                    Create an organization, link branches you registered, then invite staff — they&apos;ll access all branches
                    linked to that org. <span className="font-semibold text-gray-800">Both branches must use the same organization</span> to
                    show as &quot;Other branches&quot; on each public page.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                    <input
                      aria-label="New organization name"
                      className="h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-800 w-full sm:flex-1 min-w-0"
                      value={newOrgName}
                      onChange={(e) => setNewOrgName(e.target.value)}
                      placeholder="e.g. City Health Blood Network"
                    />
                    <Button className="rounded-xl h-11 w-full sm:w-auto shrink-0" onClick={createOrganization}>
                      Create organization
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
                  ) : (
                    <p className="text-sm text-gray-500">No organizations yet.</p>
                  )}
                </section>
    
                <section className="space-y-4 border-t border-gray-100 pt-10">
                  <h3 className="text-lg font-black text-gray-900">Invite staff</h3>
                  <p className="text-sm text-gray-600">
                    User must already be registered with the email. Assign MANAGER or STAFF role.
                  </p>
                  {orgs.length > 0 ? (
                    <>
                      <div className="flex flex-wrap gap-2 items-end">
                        <div className="flex flex-col gap-1">
                          <label htmlFor="org-staff-select" className="text-[11px] font-black text-gray-600">
                            Organization
                          </label>
                          <select
                            id="org-staff-select"
                            aria-label="Organization for staff"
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
                          aria-label="Staff email"
                          type="email"
                          className="h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold w-full sm:w-auto "
                          value={staffEmail}
                          onChange={(e) => setStaffEmail(e.target.value)}
                          placeholder="staff@example.com"
                        />
                        <select
                          aria-label="Staff role"
                          className="h-11 rounded-xl border border-gray-200 px-3 text-sm font-bold"
                          value={staffRole}
                          onChange={(e) => setStaffRole(e.target.value)}
                        >
                          <option value="STAFF">STAFF</option>
                          <option value="MANAGER">MANAGER</option>
                        </select>
                        <Button className="rounded-xl" onClick={addStaffMember}>
                          Invite
                        </Button>
                      </div>
                      {staffList.length > 0 ? (
                        <ul className="text-sm space-y-2 mt-4">
                          {staffList.map((s: any) => (
                            <li key={s.id} className="flex justify-between rounded-xl border border-gray-100 px-4 py-2">
                              <span>
                                {s.user?.fullName || s.user?.email}{" "}
                                <span className="text-gray-400">{s.user?.email}</span>
                              </span>
                              <span className="font-black text-primary">{s.role}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-gray-500">No staff loaded for this organization.</p>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-gray-500">Create an organization first.</p>
                  )}
                </section>
    
                <section className="space-y-4 border-t border-gray-100 pt-10">
                  <h3 className="text-lg font-black text-gray-900">Link active branch to organization</h3>
                  {!activeBank ? (
                    <p className="text-sm text-gray-600">Switch to a branch you can manage.</p>
                  ) : activeBank.userId !== userId ? (
                    <p className="text-sm text-gray-600">Only the person who registered this branch can link it to an org.</p>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600">
                        Current branch: <span className="font-bold">{activeBank.organization}</span>
                        {activeBank.organizationId && (
                          <span className="ml-2 text-xs text-green-700 font-semibold">
                            Already linked ({String(activeBank.organizationId).slice(-6)})
                          </span>
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2 items-center">
                        <label htmlFor="link-org-select" className="sr-only">
                          Link branch to organization
                        </label>
                        <select
                          id="link-org-select"
                          aria-label="Link branch to organization"
                          className="h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold w-full sm:w-auto "
                          value={activeBank.organizationId || ""}
                          onChange={(e) => linkBranchToOrg(e.target.value === "" ? null : e.target.value)}
                        >
                          <option value="">Not linked</option>
                          {orgs.map((o: any) => (
                            <option key={o.id} value={o.id}>
                              {o.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      {orgs.length === 0 && (
                        <p className="text-xs text-gray-500">Create an organization above, then return here.</p>
                      )}
                      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                        Repeat for each branch: switch branch in the header dropdown, then select the same organization here
                        (e.g. link both Hani and Hansama to one org).
                      </p>
                    </>
                  )}
                </section>
              </div>
  );
}
