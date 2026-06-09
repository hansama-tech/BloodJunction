"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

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

export function DashboardTab() {
  const panel = useBloodBankPanel();
  if (panel.tab !== "dashboard") return null;
  const {
    activeBank,
    camps,
    openUnitsForBloodGroup,
    report,
    reportLoading,
    setTab,
    tab,
    units,
  } = panel;
  return (
    <div className="space-y-6">
                {!activeBank ? (
                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center">
                    <p className="text-gray-600">Select a branch above, or register a blood bank to see the dashboard.</p>
                    <Button className="rounded-xl mt-4" variant="outline" onClick={() => setTab("settings")}>
                      Settings
                    </Button>
                  </div>
                ) : reportLoading && !report ? (
                  <p className="text-gray-600">Loading dashboard…</p>
                ) : (
                  <>
                    {activeBank.status === "PENDING" && (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex gap-4 items-start shadow-sm">
                        <div className="text-2xl mt-0.5">⏳</div>
                        <div className="flex-1">
                          <p className="font-bold text-amber-900 text-base">Pending Admin Approval</p>
                          <p className="text-amber-800 text-sm mt-1">
                            Your Blood Bank is currently under review and is <strong>not publicly visible</strong> yet.
                            You cannot add stock, accept requests, or manage inventory until an admin verifies and approves your registration.
                          </p>
                          <p className="text-amber-700 text-xs mt-2">
                            You will be notified by email once your blood bank is approved. This usually takes 1–2 business days.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm text-gray-600">
                        Quick links for <span className="font-semibold text-gray-900">{activeBank.organization}</span>
                      </p>
                      <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                        <Button className="rounded-xl gap-2" size="sm" onClick={() => setTab("units")}>
                          <TestTubeIcon className="h-4 w-4" />
                          Units
                        </Button>
                        <Button className="rounded-xl gap-2" size="sm" variant="outline" onClick={() => setTab("requests")}>
                          <ClipboardList className="h-4 w-4" />
                          Requests
                        </Button>
                        <Button className="rounded-xl gap-2" size="sm" variant="outline" onClick={() => setTab("inventory")}>
                          <Droplets className="h-4 w-4" />
                          Inventory
                        </Button>
                      </div>
                    </div>
    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {[
                        { label: "Available units", value: report?.unitsAvailable ?? 0, hint: "In stock (Units tab)", accent: "text-emerald-700" },
                        { label: "Collected", value: report?.unitsCollected ?? 0, hint: "Awaiting testing" },
                        { label: "In testing", value: report?.unitsTesting ?? 0, hint: "Not yet available" },
                        { label: "Expiring ≤7 days", value: report?.unitsExpiredSoon ?? 0, hint: "Available bags", accent: "text-amber-700" },
                        { label: "Open requests", value: report?.requestsOpenNearby ?? 0, hint: `District: ${activeBank.district}` },
                        { label: "Claimed by you", value: report?.requestsClaimed ?? 0, hint: "Your branch" },
                        { label: "Fulfilled (30d)", value: report?.requestsFulfilledLast30Days ?? 0, hint: "Last 30 days" },
                        { label: "Upcoming camps", value: report?.upcomingCamps ?? 0, hint: "Scheduled" },
                      ].map((k) => (
                        <div key={k.label} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                          <p className="text-[11px] font-black uppercase tracking-wide text-gray-500">{k.label}</p>
                          <p className={`text-3xl font-black mt-1 tabular-nums ${k.accent ?? "text-gray-900"}`}>{k.value}</p>
                          <p className="text-xs text-gray-500 mt-1">{k.hint}</p>
                        </div>
                      ))}
                    </div>
    
                    <div className="w-full animate-in fade-in duration-500">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div>
                          <h3 className="text-lg font-black text-gray-900">Stock by blood group</h3>
                          <p className="text-sm text-gray-600 mt-0.5">
                            {report?.inventoryMode === "UNITS"
                              ? "From AVAILABLE units (Inventory → From units mode)."
                              : "From manual inventory fields (Inventory → Manual mode)."}
                          </p>
                        </div>
                        {report?.inventoryMode === "UNITS" ? (
                          <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-1 rounded-lg">
                            Live · units
                          </span>
                        ) : (
                          <span className="text-[10px] font-black uppercase tracking-wider bg-gray-100 text-gray-700 border border-gray-200 px-2 py-1 rounded-lg">
                            Manual counts
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-2">
                        Tap a highlighted group to open <span className="font-semibold">Blood Units</span> (available stock).
                      </p>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                        {(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const).map((bg) => {
                          const n = report?.stockByGroup?.[bg] ?? 0;
                          const low = n <= 2;
                          const cellClass = low
                            ? "border-amber-300 bg-amber-50 hover:bg-amber-100/90 ring-1 ring-amber-200/80"
                            : "border-gray-100 bg-gray-50 hover:bg-gray-100/80";
                          return (
                            <button
                              key={bg}
                              type="button"
                              onClick={() => openUnitsForBloodGroup(bg)}
                              title={low ? `Low stock — view ${bg} units` : `View ${bg} units`}
                              className={`rounded-xl border px-2 py-2 text-center transition-colors cursor-pointer w-full ${cellClass}`}
                            >
                              <p className="text-[10px] font-bold text-gray-500">{bg}</p>
                              <p className={`text-lg font-black tabular-nums ${low ? "text-amber-800" : "text-gray-900"}`}>{n}</p>
                              {low ? (
                                <p className="text-[9px] font-black uppercase text-amber-700 mt-0.5">Low</p>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                      {report?.lastStockUpdate && report?.inventoryMode !== "UNITS" ? (
                        <p className="text-xs text-gray-500 mt-3">
                          Last manual stock save: {new Date(report.lastStockUpdate).toLocaleString()}
                        </p>
                      ) : null}
                    </div>
    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <p className="text-sm font-bold text-gray-500">Total units on record</p>
                        <p className="text-2xl font-black text-gray-900 mt-1">{report?.unitsTotal ?? 0}</p>
                        <p className="text-xs text-gray-600 mt-2">All statuses — Collected, Testing, Available, Issued, Discarded.</p>
                      </div>
                      <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/80 p-5">
                        <p className="text-sm font-bold text-gray-700">Multi-branch</p>
                        <p className="text-sm text-gray-600 mt-2">
                          Link branches under one organization and invite MANAGER/STAFF in Settings.
                        </p>
                        <Button className="rounded-xl mt-3" size="sm" variant="outline" onClick={() => setTab("settings")}>
                          Organization & staff
                        </Button>
                      </div>
                    </div>

                    {/* Chart Section */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm mt-6">
                      <h3 className="text-lg font-black text-gray-900 mb-6">Inventory by Blood Group</h3>
                      <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const).map(bg => ({
                            name: bg,
                            value: report?.stockByGroup?.[bg] ?? 0,
                            color: (report?.stockByGroup?.[bg] ?? 0) <= 2 ? '#fbbf24' : '#ef4444'
                          }))}>
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: 700}} />
                            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 12, fontWeight: 700}} />
                            <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                              {(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const).map((bg, index) => {
                                const val = report?.stockByGroup?.[bg] ?? 0;
                                return <Cell key={`cell-${index}`} fill={val <= 2 ? '#fbbf24' : '#ef4444'} />;
                              })}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </>
                )}
              </div>
  );
}
