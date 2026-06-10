"use client";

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
  ExternalLink,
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
import {
  ALLOWED_NEXT_BLOOD_UNIT_STATUSES,
  type BloodUnitLifecycleStatus,
  isKnownBloodUnitStatus,
} from "@/lib/blood-unit-status";
import { RADIUS_OPTIONS, UNIT_DONOR_POOL } from "./panel-constants";
import { useBloodBankPanel, type BloodBankPanelContextValue } from "./BloodBankPanelContext";
import { DashboardTab } from "./tabs/DashboardTab";
import { ExpensesTab } from "./tabs/ExpensesTab";
import { InventoryTab } from "./tabs/InventoryTab";
import { RequestsTab } from "./tabs/RequestsTab";
import { DonorsTab } from "./tabs/DonorsTab";
import { UnitsTab } from "./tabs/UnitsTab";
import { CampsTab } from "./tabs/CampsTab";
import { ReportsTab } from "./tabs/ReportsTab";
import { SettingsTab } from "./tabs/SettingsTab";

export function BloodBankPanelLayout() {
  const panel = useBloodBankPanel();
  if (panel.loading) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center">
        <CustomLoader />
      </div>
    );
  }
  return <BloodBankPanelLayoutBody panel={panel} />;
}

function BloodBankPanelLayoutBody({ panel }: { panel: BloodBankPanelContextValue }) {
  const {
    RADIUS_OPTIONS,
    UNIT_DONOR_POOL,
    accessibleBanks,
    activeBank,
    activeNavLabel,
    addCampDeskUnit,
    addStaffMember,
    availableUnitsForIssue,
    bumpDriveUnitStatus,
    campAssignableStaff,
    campAssignedUserIds,
    campBannerImageUrl,
    campCreateFormOpen,
    campDescription,
    campDeskBarcode,
    campDeskBloodGroup,
    campDeskDonorDebounced,
    campDeskDonorLoading,
    campDeskDonorPick,
    campDeskDonorQuery,
    campDeskDonorSuggestions,
    campDeskExpiry,
    campDeskKm,
    campDeskPool,
    campDriveCamp,
    campDriveOpen,
    campDriveUnits,
    campDriveUnitsLoading,
    campEditAssignedUserIds,
    campEditBannerImageUrl,
    campEditDescription,
    campEditEndAt,
    campEditId,
    campEditLoc,
    campEditLocNonce,
    campEditOpen,
    campEditSaving,
    campEditStartAt,
    campEditTitle,
    campEndAt,
    campLoc,
    campLocNonce,
    campStartAt,
    campTitle,
    campVenueAddressLine,
    camps,
    campsForUnitPicker,
    campsLoading,
    claimedRequests,
    closeDonorDetail,
    closeIssueDialog,
    closeLinkDonorDialog,
    confirmIssueUnit,
    createCamp,
    createOrganization,
    createUnit,
    displayedUnits,
    donorBloodGroup,
    donorDetail,
    donorDetailError,
    donorDetailLoading,
    donorDetailOpen,
    donorGeoHint,
    donorRadiusKm,
    donorRestDays,
    donors,
    donorsFiltersExpanded,
    donorsLoading,
    fetchAccessible,
    fetchCamps,
    fetchDonors,
    fetchOrganizations,
    fetchReport,
    fetchRequests,
    fetchUnits,
    handleUnitStatusClick,
    highlightUnitId,
    inventoryUserData,
    isoToDatetimeLocalValue,
    issueCollectorMobile,
    issueCollectorName,
    issueDialogOpen,
    issueDoctorName,
    issueExpectedUnits,
    issueHospitalName,
    issueMode,
    issuePatientName,
    issuePrintOpen,
    issueReceiptData,
    issueReceiptLang,
    issueReceiptPrintLayout,
    issueRequestId,
    issueSaving,
    issueSelectedRequest,
    issueSelectedUnitIds,
    issueTestingCharges,
    issueUnitCountMismatch,
    issueableRequests,
    linkBranchToOrg,
    linkDonorPick,
    linkDonorQuery,
    linkDonorQueryDebounced,
    linkDonorSaving,
    linkDonorSearchLoading,
    linkDonorSuggestions,
    linkDonorUnit,
    loading,
    mobileNavOpen,
    navItems,
    newOrgName,
    onlyReadyToContactDonors,
    openCampDriveWorkspace,
    openCampEdit,
    openDonorDetail,
    openIssueDialog,
    openLinkDonorDialog,
    openReceiptPrint,
    openRequests,
    openRequestsGeoHint,
    openRequestsListUsedKmSort,
    openRequestsRadiusKm,
    openUnitsForBloodGroup,
    openWalkinDialog,
    orgs,
    reloadCampDriveUnits,
    report,
    reportLoading,
    requestsFiltersExpanded,
    requestsLoading,
    resetWalkinForm,
    saveCampEdit,
    saveLinkDonorToUnit,
    savePublicSlug,
    saveReceiptSettings,
    selectPanelTab,
    selectedBankId,
    setAccessibleBanks,
    setCampAssignableStaff,
    setCampAssignedUserIds,
    setCampBannerImageUrl,
    setCampCreateFormOpen,
    setCampDescription,
    setCampDeskBarcode,
    setCampDeskBloodGroup,
    setCampDeskDonorDebounced,
    setCampDeskDonorLoading,
    setCampDeskDonorPick,
    setCampDeskDonorQuery,
    setCampDeskDonorSuggestions,
    setCampDeskExpiry,
    setCampDeskKm,
    setCampDeskPool,
    setCampDriveCamp,
    setCampDriveOpen,
    setCampDriveUnits,
    setCampDriveUnitsLoading,
    setCampEditAssignedUserIds,
    setCampEditBannerImageUrl,
    setCampEditDescription,
    setCampEditEndAt,
    setCampEditId,
    setCampEditLoc,
    setCampEditLocNonce,
    setCampEditOpen,
    setCampEditSaving,
    setCampEditStartAt,
    setCampEditTitle,
    setCampEndAt,
    setCampLoc,
    setCampLocNonce,
    setCampStartAt,
    setCampTitle,
    setCamps,
    setCampsLoading,
    setClaimedRequests,
    setDonorBloodGroup,
    setDonorDetail,
    setDonorDetailError,
    setDonorDetailLoading,
    setDonorDetailOpen,
    setDonorGeoHint,
    setDonorRadiusKm,
    setDonorRestDays,
    setDonors,
    setDonorsFiltersExpanded,
    setDonorsLoading,
    setHighlightUnitId,
    setIssueCollectorMobile,
    setIssueCollectorName,
    setIssueDialogOpen,
    setIssueDoctorName,
    setIssueHospitalName,
    setIssueMode,
    setIssuePatientName,
    setIssuePrintOpen,
    setIssueReceiptData,
    setIssueReceiptLang,
    setIssueReceiptPrintLayout,
    setIssueRequestId,
    setIssueSaving,
    setIssueSelectedUnitIds,
    setIssueTestingCharges,
    setLinkDonorPick,
    setLinkDonorQuery,
    setLinkDonorQueryDebounced,
    setLinkDonorSaving,
    setLinkDonorSearchLoading,
    setLinkDonorSuggestions,
    setLinkDonorUnit,
    setLoading,
    setMobileNavOpen,
    setNewOrgName,
    setOnlyReadyToContactDonors,
    setOpenRequests,
    setOpenRequestsGeoHint,
    setOpenRequestsListUsedKmSort,
    setOpenRequestsRadiusKm,
    setOrgs,
    setReport,
    setReportLoading,
    setRequestsFiltersExpanded,
    setRequestsLoading,
    setSelectedBankId,
    setSettingsBusy,
    setSettingsOrgId,
    setSettingsReceiptLang,
    setSettingsReceiptLangSaving,
    setSettingsReceiptPrintLayout,
    setSettingsSlug,
    setSettingsSlugSaving,
    setStaffEmail,
    setStaffList,
    setStaffRole,
    setTab,
    setUnitBarcode,
    setUnitBloodGroup,
    setUnitDonorPick,
    setUnitDonorPool,
    setUnitDonorQuery,
    setUnitDonorQueryDebounced,
    setUnitDonorSearchKm,
    setUnitDonorSearchLoading,
    setUnitDonorSuggestions,
    setUnitExpiry,
    setUnitFiltersExpanded,
    setUnitListBloodGroup,
    setUnitListCampId,
    setUnitListExpiryFilter,
    setUnitListSearch,
    setUnitListStatus,
    setUnits,
    setUnitsLoading,
    setUserData,
    setUserId,
    setWalkinBirthDate,
    setWalkinBloodGroup,
    setWalkinEmail,
    setWalkinFullName,
    setWalkinGender,
    setWalkinLoc,
    setWalkinLocNonce,
    setWalkinMobile,
    setWalkinOpen,
    setWalkinSubmitting,
    setWalkinWeight,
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
    submitWalkInDonor,
    tab,
    toggleIssueUnit,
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
    updateCampStatus,
    updateRequest,
    updateUnitStatus,
    userData,
    userId,
    walkinBirthDate,
    walkinBloodGroup,
    walkinEmail,
    walkinFullName,
    walkinGender,
    walkinGeoSeedFromBank,
    walkinLoc,
    walkinLocNonce,
    walkinMobile,
    walkinOpen,
    walkinSubmitting,
    walkinWeight,
  } = panel;

  return (
    <div className="min-h-screen bg-gray-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1400px] mx-auto">

        {/* Mobile Sidebar Trigger */}
        <div className="w-fit mb-6 lg:hidden">
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="bg-white hover:bg-red-50 text-gray-700 border-gray-200 shadow-sm rounded-xl">
                <ChevronLeftSquare className="mr-2 h-5 w-5" /> Menu
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="glass-panel w-[85vw] sm:w-[350px] p-0 flex flex-col h-full">
              <div className="p-6 pb-4 border-b border-gray-100 flex-shrink-0">
                <SheetHeader className="text-left">
                  <SheetTitle className="text-2xl font-bold text-gray-900 mt-2">Panel Menu</SheetTitle>
                </SheetHeader>
              </div>

              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                {activeBank ? (
                <div className="mt-6 rounded-2xl border border-gray-100 bg-gray-50/80 p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Active branch</p>
                  <p className="font-bold text-gray-900 mt-1">{activeBank.organization}</p>
                  <p className="text-sm text-gray-600">
                    {activeBank.city}, {activeBank.district}
                  </p>
                </div>
              ) : null}

              {accessibleBanks.length > 1 && activeBank ? (
                <div className="mt-4">
                  <label htmlFor="branch-select-mobile-sheet" className="text-xs font-bold text-gray-500 mb-2 block">
                    Switch branch
                  </label>
                  <select
                    id="branch-select-mobile-sheet"
                    aria-label="Switch branch"
                    className="w-full h-11 rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                  >
                    {accessibleBanks.map((b: any) => (
                      <option key={b.id} value={b.id}>
                        {b.organization} — {b.city}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="mt-8 flex flex-col gap-2">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => selectPanelTab(item.id)}
                    disabled={item.disabled}
                    className={`text-left px-4 py-3.5 rounded-xl transition-all font-medium text-sm flex items-center gap-3 ${
                      tab === item.id
                        ? "bg-red-50 text-primary shadow-sm"
                        : item.disabled
                          ? "opacity-50 cursor-not-allowed text-gray-400"
                          : "text-gray-600 hover:bg-gray-100/50"
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </button>
                ))}

                  <div className="mt-6 pt-6 border-t border-gray-100">
                    <Button variant="outline" className="w-full justify-start rounded-xl border-gray-200 text-gray-700 font-bold" asChild>
                      <Link href="/add-bloodbank">
                        <Plus className="mr-3 h-5 w-5" /> Add branch
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 h-full">
          {/* Desktop Sidebar */}
          <div className="hidden lg:flex w-full lg:w-72 xl:w-80 flex-col gap-6 shrink-0">
            {/* Blood Bank Info Card */}
            <div className="bg-white rounded-[2rem] p-6 soft-shadow border border-gray-100 flex flex-col gap-4 group relative overflow-hidden">
              <div className="inline-flex items-center gap-2 rounded-full bg-red-50 text-primary border border-red-100 px-4 py-2 w-fit">
                <Building2 className="h-4 w-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Blood Bank</span>
              </div>

              {activeBank ? (
                <>
                  <div className="flex flex-col w-full mt-2">
                    <h3 className="text-xl font-bold text-gray-900 leading-tight">{activeBank.organization}</h3>
                    <span className="text-sm font-medium text-gray-500 mt-1">{activeBank.city}, {activeBank.district}</span>
                    
                    <div className="mt-4 flex flex-col sm:flex-row items-start gap-2">
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-tighter rounded-full border border-emerald-100/50 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Approved
                      </span>
                      {accessibleBanks.length > 1 && (
                        <span className="px-3 py-1 bg-gray-50 text-gray-600 text-[10px] font-black uppercase tracking-tighter rounded-full border border-gray-200">
                          {accessibleBanks.length} Branches
                        </span>
                      )}
                    </div>
                  </div>

                  {activeBank.slug && (
                    <a 
                      href={bloodBankPublicPath(activeBank.slug)} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="mt-2 text-sm text-blue-600 font-bold hover:text-blue-700 flex items-center gap-1 w-fit transition-colors"
                    >
                      View Public Page <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  {accessibleBanks.length > 1 && (
                    <div className="mt-4 pt-4 border-t border-gray-100 w-full">
                      <label htmlFor="branch-select" className="text-xs font-bold text-gray-500 mb-2 block">Switch Branch</label>
                      <select
                        id="branch-select"
                        className="w-full h-11 rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm font-bold text-gray-800 focus:ring-2 focus:ring-primary focus:border-primary"
                        value={selectedBankId}
                        onChange={(e) => setSelectedBankId(e.target.value)}
                      >
                        {accessibleBanks.map((b: any) => (
                          <option key={b.id} value={b.id}>
                            {b.organization} — {b.city}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-4 text-center">
                  <p className="text-sm text-gray-500">No branch selected</p>
                </div>
              )}
            </div>

            {/* Navigation Menu */}
            <div className="bg-white rounded-[2rem] p-3 soft-shadow border border-gray-100 flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => selectPanelTab(item.id)}
                  disabled={item.disabled}
                  className={`text-left px-5 py-3.5 rounded-2xl transition-all font-bold text-[14px] flex items-center justify-between group ${
                    tab === item.id
                      ? "bg-red-50 text-primary shadow-sm"
                      : item.disabled
                        ? "opacity-50 cursor-not-allowed text-gray-400"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-xl transition-colors ${tab === item.id ? "bg-white shadow-sm" : "bg-gray-50 group-hover:bg-white"}`}>
                      <item.icon className="h-4 w-4" />
                    </div>
                    {item.label}
                  </div>
                  {tab === item.id && <ChevronRight size={16} className="animate-in fade-in slide-in-from-left-2" />}
                </button>
              ))}

              <div className="mt-4 pt-4 border-t border-gray-50 px-2 flex flex-col gap-2">
                <Button variant="ghost" className="w-full justify-start px-5 py-6 text-gray-700 hover:bg-gray-50 hover:text-gray-900 rounded-2xl font-bold" asChild>
                  <Link href="/add-bloodbank">
                    <Plus className="mr-3 h-5 w-5" /> Add branch
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col gap-4 sm:gap-6 min-w-0">
            <div className="lg:hidden bg-white rounded-3xl border border-gray-100 soft-shadow p-4 sm:p-5 space-y-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Blood Bank Panel</p>
                <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 mt-1">{activeNavLabel}</h1>
                {activeBank ? (
                  <p className="text-sm text-gray-600 mt-1 truncate">
                    {activeBank.organization} · {activeBank.city}
                  </p>
                ) : (
                  <p className="text-sm text-gray-600 mt-1">No active branch</p>
                )}
              </div>
              {accessibleBanks.length > 1 && activeBank ? (
                <div>
                  <label htmlFor="branch-select-mobile" className="text-xs font-bold text-gray-500 mb-2 block">
                    Switch branch
                  </label>
                  <select
                    id="branch-select-mobile"
                    aria-label="Switch branch"
                    className="w-full h-11 rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm font-bold text-gray-800"
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                  >
                    {accessibleBanks.map((b: any) => (
                      <option key={b.id} value={b.id}>
                        {b.organization} — {b.city}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </div>

            <div className="flex-1 bg-white rounded-[2rem] sm:rounded-[2.5rem] soft-shadow border border-gray-100 p-4 sm:p-6 md:p-8 lg:p-10 min-h-[min(60vh,520px)] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-red-50/30 rounded-full blur-3xl -z-0 pointer-events-none -mr-32 -mt-32" />
              <div className="relative z-10 w-full min-w-0">
                <div
                  className={`hidden lg:flex items-center justify-between gap-4 border-b border-gray-100 ${
                    tab === "units" ? "mb-4 pb-3" : "mb-8 pb-4"
                  }`}
                >
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{activeNavLabel}</h2>
                    {activeBank && tab !== "units" ? (
                      <p className="text-sm text-gray-500 mt-1">
                        {activeBank.organization} — {activeBank.city}, {activeBank.district}
                      </p>
                    ) : null}
                  </div>
                </div>

        <DashboardTab />
        <InventoryTab />
        <RequestsTab />
        <DonorsTab />
        <UnitsTab />
        <CampsTab />
        <ReportsTab />
        <ExpensesTab />
        <SettingsTab />
              </div>
            </div>
          </div>
        </div>

      <Dialog
        open={issueDialogOpen}
        onOpenChange={(o) => {
          if (!o) closeIssueDialog();
          else setIssueDialogOpen(true);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black pr-6">Issue blood — receipt</DialogTitle>
            <DialogDescription className="text-left space-y-2">
              <span className="block">
                Select one or more AVAILABLE units (each checkbox = one full bag). A numbered receipt is created (patient, doctor,
                collector, print).
              </span>
              <span className="block text-blue-900 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-xs font-medium">
                Example: patient needs ~600 ml → select <strong>2 units</strong> of the same group. This app does not issue partial ml
                from one bag.
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-sm font-bold text-gray-800">Units to issue</Label>
              {availableUnitsForIssue.length === 0 ? (
                <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                  No AVAILABLE units. Move units to Available first.
                </p>
              ) : (
                <div className="max-h-40 overflow-y-auto rounded-xl border border-gray-200 divide-y divide-gray-100">
                  {availableUnitsForIssue.map((u: any) => (
                    <label
                      key={u.id}
                      className="flex items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-gray-50 text-sm"
                    >
                      <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        checked={issueSelectedUnitIds.includes(u.id)}
                        onChange={() => toggleIssueUnit(u.id)}
                      />
                      <span className="font-bold text-gray-900">{u.bloodGroup}</span>
                      <span className="text-gray-600">{u.barcode || "no barcode"}</span>
                      {u.donorName ? <span className="text-gray-500 truncate">• {u.donorName}</span> : null}
                    </label>
                  ))}
                </div>
              )}
              {issueSelectedUnitIds.length > 0 ? (
                <p className="text-xs font-bold text-gray-600">{issueSelectedUnitIds.length} unit(s) selected</p>
              ) : null}
              {issueMode === "request" && issueExpectedUnits != null ? (
                <p className="text-xs text-gray-600">
                  Request needs: <span className="font-bold text-gray-900">{issueExpectedUnits} unit(s)</span>
                  {issueSelectedRequest?.bloodQuantity ? ` (${issueSelectedRequest.bloodQuantity})` : ""}
                </p>
              ) : null}
              {issueUnitCountMismatch ? (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-medium">
                  You selected {issueSelectedUnitIds.length} unit(s) but the request asks for {issueExpectedUnits}. Adjust
                  selection or confirm you intend to issue a different count.
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={issueMode === "request" ? "default" : "outline"}
                className="rounded-xl"
                onClick={() => setIssueMode("request")}
                disabled={issueableRequests.length === 0}
              >
                From request
              </Button>
              <Button
                type="button"
                variant={issueMode === "manual" ? "default" : "outline"}
                className="rounded-xl"
                onClick={() => setIssueMode("manual")}
              >
                Manual entry
              </Button>
            </div>

            {issueMode === "request" ? (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="issue-request-select" className="text-sm font-bold text-gray-800">
                    Blood request
                  </Label>
                  {requestsLoading ? (
                    <p className="text-sm text-gray-600">Loading requests…</p>
                  ) : issueableRequests.length === 0 ? (
                    <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                      No open or claimed requests. Use manual entry, or claim a request under the Requests tab first.
                    </p>
                  ) : (
                    <select
                      id="issue-request-select"
                      aria-label="Blood request for issue"
                      className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm font-bold text-gray-900"
                      value={issueRequestId}
                      onChange={(e) => setIssueRequestId(e.target.value)}
                    >
                      <option value="">Select patient request…</option>
                      {issueableRequests.map((r: any) => (
                        <option key={r.id} value={r.id}>
                          {r.patientName} — {r.bloodGroup} — needs {r.bloodQuantity || "?"} — {r.city}
                          {r.stage === "OPEN" ? " (open)" : " (claimed)"}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                {issueRequestId ? (
                  <div className="rounded-xl bg-gray-50 border border-gray-100 px-4 py-3 text-sm space-y-1">
                    <p>
                      <span className="font-bold text-gray-700">Patient:</span> {issuePatientName || "—"}
                    </p>
                    <p>
                      <span className="font-bold text-gray-700">Doctor:</span> {issueDoctorName || "—"}
                    </p>
                    <p>
                      <span className="font-bold text-gray-700">Hospital:</span> {issueHospitalName || "—"}
                    </p>
                    <p>
                      <span className="font-bold text-gray-700">Units needed:</span>{" "}
                      {issueSelectedRequest?.bloodQuantity || "—"}
                      {issueExpectedUnits != null ? (
                        <span className="text-gray-600"> → issue {issueExpectedUnits} bag(s)</span>
                      ) : null}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="issue-patient" className="text-sm font-bold text-gray-800">
                    Patient name *
                  </Label>
                  <input
                    id="issue-patient"
                    className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                    placeholder="e.g. Ramesh Patel"
                    value={issuePatientName}
                    onChange={(e) => setIssuePatientName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="issue-doctor" className="text-sm font-bold text-gray-800">
                    Doctor
                  </Label>
                  <input
                    id="issue-doctor"
                    className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                    placeholder="Dr. name"
                    value={issueDoctorName}
                    onChange={(e) => setIssueDoctorName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="issue-hospital" className="text-sm font-bold text-gray-800">
                    Hospital
                  </Label>
                  <input
                    id="issue-hospital"
                    className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                    placeholder="Hospital / address"
                    value={issueHospitalName}
                    onChange={(e) => setIssueHospitalName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 border-t border-gray-100 pt-4">
              <div className="space-y-2">
                <Label htmlFor="issue-collector" className="text-sm font-bold text-gray-800">
                  Collector name
                </Label>
                <input
                  id="issue-collector"
                  className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                  placeholder="Who collected from bank"
                  value={issueCollectorName}
                  onChange={(e) => setIssueCollectorName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="issue-collector-mobile" className="text-sm font-bold text-gray-800">
                  Collector mobile
                </Label>
                <input
                  id="issue-collector-mobile"
                  className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                  placeholder="Mobile"
                  value={issueCollectorMobile}
                  onChange={(e) => setIssueCollectorMobile(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="issue-testing" className="text-sm font-bold text-gray-800">
                  Testing charges (optional)
                </Label>
                <input
                  id="issue-testing"
                  className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                  placeholder="e.g. ₹500 or as per policy"
                  value={issueTestingCharges}
                  onChange={(e) => setIssueTestingCharges(e.target.value)}
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" className="rounded-xl" onClick={closeIssueDialog}>
              Cancel
            </Button>
            <Button
              type="button"
              className="rounded-xl"
              onClick={confirmIssueUnit}
              disabled={issueSaving || availableUnitsForIssue.length === 0}
            >
              {issueSaving ? "Saving…" : "Create receipt & issue"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {issuePrintOpen && issueReceiptData ? (
        <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 sm:p-8">
          <button
            type="button"
            className="absolute inset-0 bg-black/80"
            aria-label="Close receipt preview"
            onClick={() => {
              setIssuePrintOpen(false);
              setIssueReceiptData(null);
            }}
          />
          <div className="relative z-10 w-full max-w-3xl max-h-[95vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 pr-8">
              <h2 className="text-xl font-black text-gray-900">Issue receipt</h2>
              <p className="text-sm text-gray-600 mt-1">
                Receipt {issueReceiptData.receiptNumber} — choose print layout below (one page per bag, or all bags on one
                page). Use <strong>Download PDF</strong> or <strong>Print</strong>.
              </p>
            </div>
            <BloodIssueReceiptPrint
              receipt={issueReceiptData}
              lang={issueReceiptLang}
              layout={issueReceiptPrintLayout}
              onLangChange={setIssueReceiptLang}
              onLayoutChange={setIssueReceiptPrintLayout}
              onClose={() => {
                setIssuePrintOpen(false);
                setIssueReceiptData(null);
              }}
            />
          </div>
        </div>
      ) : null}

      <Dialog open={donorDetailOpen} onOpenChange={(o) => (!o ? closeDonorDetail() : setDonorDetailOpen(true))}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black pr-6">
              {donorDetailLoading ? "Loading…" : donorDetail?.fullName || "Donor details"}
            </DialogTitle>
            <DialogDescription className="text-left">
              Same district as this branch. Registry record read-only preview.
            </DialogDescription>
          </DialogHeader>
          {donorDetailLoading ? (
            <p className="text-sm text-gray-600 py-6">Fetching donor profile…</p>
          ) : donorDetailError ? (
            <p className="text-sm text-red-700 font-semibold py-4">{donorDetailError}</p>
          ) : donorDetail ? (
            <div className="space-y-0 text-sm divide-y divide-gray-100 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start border-0 border-b border-gray-100">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">Blood group</span>
                <span className="font-bold text-gray-900">{donorDetail.bloodGroup}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">Mobile</span>
                <span className="font-bold text-gray-900">{donorDetail.mobileNo ?? "—"}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">Email</span>
                <span className="font-bold text-gray-900 break-all">{donorDetail.email ?? "—"}</span>
              </div>
              {(donorDetail.registryUserName || donorDetail.registryEmail) && (
                <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                  <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">Account</span>
                  <span className="font-bold text-gray-900 break-all">
                    {donorDetail.registryUserName ? `@${donorDetail.registryUserName}` : null}
                    {donorDetail.registryUserName && donorDetail.registryEmail ? " · " : null}
                    {donorDetail.registryEmail ?? ""}
                  </span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">Gender / DOB</span>
                <span className="font-bold text-gray-900">
                  {donorDetail.gender ?? "—"}
                  {donorDetail.birthDate ? ` · ${donorDetail.birthDate}` : ""}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">Weight</span>
                <span className="font-bold text-gray-900">{donorDetail.weight ?? "—"}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">Area</span>
                <span className="font-bold text-gray-900">
                  {[donorDetail.village, donorDetail.city].filter(Boolean).join(", ") || "—"}
                  <br />
                  <span className="text-xs font-semibold text-gray-600">{donorDetail.district}, {donorDetail.state}</span>
                  {donorDetail.pincode ? (
                    <>
                      {" "}
                      · <span className="tabular-nums">{donorDetail.pincode}</span>
                    </>
                  ) : null}
                </span>
              </div>
              {donorDetail.fullAddress ? (
                <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                  <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">Full address</span>
                  <span className="font-bold text-gray-900">{donorDetail.fullAddress}</span>
                </div>
              ) : null}
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">Donation rhythm</span>
                <span className="font-bold text-gray-900">
                  Last: {donorDetail.lastDonationDate || "—"}
                  {donorDetail.intervalEligible === false && donorDetail.coolingOffUntil
                    ? ` · Cool until ${donorDetail.coolingOffUntil}`
                    : donorDetail.intervalEligible
                      ? " · Interval OK"
                      : ""}
                  {donorDetail.isAvailable === false ? " · Flagged not available" : ""}
                </span>
              </div>
            </div>
          ) : null}
          {!donorDetailLoading && donorDetail?.mobileNo && (
            <DialogFooter className="flex-wrap gap-2 sm:justify-start pt-4">
              <Button variant="outline" className="rounded-xl" asChild>
                <a href={`tel:${donorDetail.mobileNo}`}>Call</a>
              </Button>
              <Button className="rounded-xl bg-emerald-600 hover:bg-emerald-700" asChild>
                <a
                  href={`https://wa.me/91${String(donorDetail.mobileNo).replace(/\D/g, "")}?text=${encodeURIComponent(
                    `Hello ${donorDetail.fullName}, reaching you from blood bank (${activeBank?.city}).`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={walkinOpen}
        onOpenChange={(o) => {
          setWalkinOpen(o);
          if (!o) resetWalkinForm();
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-black pr-8">Walk-in donor</DialogTitle>
            <DialogDescription className="text-left text-xs">
              Address defaults to this branch; search India (same state) if the donor lives elsewhere. Saves donor in chosen district.
              <span className="font-semibold text-gray-900"> If you fill email:</span> matching login → donor is linked + email notice;
              new email → BloodJunction <span className="font-semibold">User</span> is created, random password sent by email (change after
              login). No email → donor only, no login. Same blood group as the unit bag. Then <span className="font-semibold">Add unit</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm">
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label htmlFor="walkin-full" className="text-[11px] font-black text-gray-600">
                Full name
              </label>
              <input
                id="walkin-full"
                aria-label="Walk-in full name"
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinFullName}
                onChange={(e) => setWalkinFullName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="walkin-mobile" className="text-[11px] font-black text-gray-600">
                Mobile <span className="font-bold text-red-600">*</span>
              </label>
              <input
                id="walkin-mobile"
                aria-label="Walk-in mobile"
                required
                autoComplete="tel"
                placeholder="10-digit number"
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinMobile}
                onChange={(e) => setWalkinMobile(e.target.value)}
                inputMode="tel"
              />
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label htmlFor="walkin-email" className="text-[11px] font-black text-gray-600">
                Email (optional · enables app account)
              </label>
              <input
                id="walkin-email"
                type="email"
                aria-label="Walk-in email for account link or create"
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinEmail}
                onChange={(e) => setWalkinEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="walkin-bg" className="text-[11px] font-black text-gray-600">
                Blood group
              </label>
              <select
                id="walkin-bg"
                aria-label="Walk-in blood group"
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinBloodGroup}
                onChange={(e) => setWalkinBloodGroup(e.target.value)}
              >
                {["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="walkin-gender" className="text-[11px] font-black text-gray-600">
                Gender
              </label>
              <select
                id="walkin-gender"
                aria-label="Walk-in gender"
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinGender}
                onChange={(e) => setWalkinGender(e.target.value)}
              >
                <option value="">Choose</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="walkin-dob" className="text-[11px] font-black text-gray-600">
                Birth date
              </label>
              <input
                id="walkin-dob"
                type="date"
                aria-label="Walk-in birth date"
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinBirthDate}
                onChange={(e) => setWalkinBirthDate(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="walkin-weight" className="text-[11px] font-black text-gray-600">
                Weight (e.g. 65 kg)
              </label>
              <input
                id="walkin-weight"
                aria-label="Walk-in weight"
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                placeholder="65"
                value={walkinWeight}
                onChange={(e) => setWalkinWeight(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="text-gray-900 font-black text-[11px] uppercase tracking-wide flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-700" />
                  Donor address (search or branch default)
                </Label>
                {activeBank ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-lg h-8 text-[11px] font-black"
                    onClick={() => {
                      setWalkinLoc(walkinGeoSeedFromBank(activeBank));
                      setWalkinLocNonce((n) => n + 1);
                    }}
                  >
                    Use branch defaults
                  </Button>
                ) : null}
              </div>
              {activeBank ? (
                <LocationSelector
                  key={`walkin-loc-${walkinLocNonce}`}
                  defaultAddress={[activeBank.city, activeBank.district, activeBank.state, "India"].filter(Boolean).join(", ")}
                  placeholder="Search village, town, district…"
                  onLocationSelect={(data) =>
                    setWalkinLoc({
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
              ) : null}
              <p className="text-[11px] text-blue-900 font-semibold flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" /> Same workflow as donate-blood forms. Selected state must match this branch
                ({activeBank?.state}); district/city can change.
              </p>
              <div className="bg-white rounded-xl border border-gray-100 p-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <p className="font-black uppercase text-gray-400">State</p>
                  <p className="font-bold text-gray-900 truncate">{walkinLoc.state || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">District</p>
                  <p className="font-bold text-gray-900 truncate">{walkinLoc.district || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">City</p>
                  <p className="font-bold text-gray-900 truncate">{walkinLoc.city || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">Pin</p>
                  <p className="font-bold text-gray-900 tabular-nums">{walkinLoc.pincode || "—"}</p>
                </div>
                <div className="col-span-2 md:col-span-4">
                  <label htmlFor="walkin-village" className="font-black uppercase text-gray-400">
                    Area / village
                  </label>
                  <input
                    id="walkin-village"
                    type="text"
                    aria-label="Donor area or village"
                    className="mt-1 w-full max-w-md h-8 rounded-lg border border-gray-200 bg-white px-2 text-[12px] font-bold text-gray-900 placeholder:font-semibold placeholder:text-gray-400"
                    placeholder="Refine area (optional)"
                    value={walkinLoc.village}
                    onChange={(e) =>
                      setWalkinLoc((prev) => ({ ...prev, village: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-wrap gap-2 sm:justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={() => {
                setWalkinOpen(false);
                resetWalkinForm();
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="rounded-xl"
              disabled={walkinSubmitting}
              onClick={() => submitWalkInDonor()}
            >
              {walkinSubmitting ? "Saving…" : "Save & link donor"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={campDriveOpen}
        onOpenChange={(o) => {
          setCampDriveOpen(o);
          if (!o) {
            setCampDriveCamp(null);
            setCampDriveUnits([]);
          }
        }}
      >
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto sm:rounded-2xl gap-0 p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-black pr-8">Camp drive — collect &amp; advance</DialogTitle>
            <DialogDescription className="text-left text-xs space-y-2 pt-1">
              {campDriveCamp ? (
                <>
                  <p className="font-black text-gray-900 text-sm">{campDriveCamp.title}</p>
                  <p className="text-gray-600">
                    {campDriveCamp.startAt ? new Date(campDriveCamp.startAt).toLocaleString() : "—"} · Status:{" "}
                    <span className="font-bold">{campDriveCamp.status}</span>
                  </p>
                  <p className="text-gray-700">{campDriveCamp.address || `${campDriveCamp.city}, ${campDriveCamp.district}`}</p>
                </>
              ) : null}
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-950 leading-snug">
                New bags are saved as <strong>Collected</strong>. Branch <strong>stock counts</strong> only change when you mark{" "}
                <strong>Available</strong> (after Testing). Continue the same pathway as branch units — just scoped to this drive.
              </div>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 mt-5">
            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 space-y-4">
              <p className="text-sm font-black text-gray-900">Collect bag at drive</p>

              <PanelStepSection step={1} title="Donor" required className="bg-white">
                <div className="flex flex-wrap gap-2 items-end">
                  <div className="flex flex-col gap-1 flex-1 w-full sm:w-auto ">
                    <label htmlFor="campdesk-donor-q" className="text-[10px] font-black text-gray-500">
                      Search
                    </label>
                    <input
                      id="campdesk-donor-q"
                      className="h-10 w-full rounded-xl border border-gray-200 px-3 text-sm font-bold text-gray-800"
                      value={campDeskDonorQuery}
                      onChange={(e) => setCampDeskDonorQuery(e.target.value)}
                      placeholder="Name, mobile, email…"
                      autoComplete="off"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-black text-gray-500">Pool</label>
                    <select
                      aria-label="Camp drive donor pool filter"
                      className="h-10 w-full sm:w-auto rounded-xl border border-gray-200 px-3 text-xs font-black text-gray-800"
                      value={campDeskPool}
                      onChange={(e) => setCampDeskPool(e.target.value as "all" | "ready" | "soon")}
                    >
                      {UNIT_DONOR_POOL.map((o) => (
                        <option key={`cd-${o.value}`} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-black text-gray-500">Radius</label>
                    <select
                      aria-label="Camp drive donor search radius"
                      className="h-10 w-full sm:w-auto rounded-xl border border-gray-200 px-3 text-xs font-black text-gray-800"
                      value={campDeskKm}
                      onChange={(e) => setCampDeskKm(e.target.value)}
                    >
                      {RADIUS_OPTIONS.map((o) => (
                        <option key={`cdr-${o.value || "none"}`} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-xl h-10 text-[11px] font-black whitespace-nowrap"
                    onClick={openWalkinDialog}
                  >
                    Walk‑in
                  </Button>
                </div>
                {campDeskDonorLoading ? <p className="text-[11px] text-gray-500">Searching…</p> : null}
                {campDeskDonorSuggestions.length > 0 ? (
                  <ul className="max-h-32 overflow-y-auto rounded-lg border border-gray-100 divide-y text-xs bg-white">
                    {campDeskDonorSuggestions.map((d: any) => (
                      <li key={`cds-${d.id}`}>
                        <button
                          type="button"
                          className="w-full text-left px-2 py-2 hover:bg-red-50"
                          onClick={() => {
                            setCampDeskDonorPick({
                              id: d.id,
                              fullName: d.fullName,
                              bloodGroup: d.bloodGroup,
                              isAvailable: d.isAvailable,
                              intervalEligible: d.intervalEligible,
                              coolingOffUntil: d.coolingOffUntil ?? null,
                            });
                            if (d.bloodGroup) setCampDeskBloodGroup(d.bloodGroup);
                            setCampDeskDonorSuggestions([]);
                            setCampDeskDonorQuery("");
                          }}
                        >
                          <span className="font-bold">{d.fullName}</span> · {d.bloodGroup} · {d.mobileNo}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : campDeskDonorDebounced.length >= 2 && !campDeskDonorLoading ? (
                  <p className="text-[11px] text-gray-500">No registry matches.</p>
                ) : null}
                {campDeskDonorPick ? (
                  <div className="flex flex-wrap gap-2 items-center text-[11px] font-bold">
                    Linked:{" "}
                    <button type="button" className="text-primary underline underline-offset-2" onClick={() => openDonorDetail(campDeskDonorPick.id)}>
                      {campDeskDonorPick.fullName}
                    </button>
                    <Button type="button" variant="outline" size="sm" className="h-7 text-[11px]" onClick={() => setCampDeskDonorPick(null)}>
                      Clear
                    </Button>
                  </div>
                ) : null}
              </PanelStepSection>

              <PanelStepSection step={2} title="Bag details" disabled={!campDeskDonorPick} className="bg-white">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-end">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="campdesk-bg" className="text-[11px] font-black text-gray-600">
                      Group
                    </label>
                    <select
                      id="campdesk-bg"
                      aria-label="Drive unit blood group"
                      className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                      value={campDeskBloodGroup}
                      onChange={(e) => setCampDeskBloodGroup(e.target.value)}
                      disabled={!campDeskDonorPick}
                    >
                      {["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="campdesk-barcode" className="text-[11px] font-black text-gray-600">
                      Barcode
                    </label>
                    <input
                      id="campdesk-barcode"
                      className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                      value={campDeskBarcode}
                      onChange={(e) => setCampDeskBarcode(e.target.value)}
                      placeholder="optional"
                      disabled={!campDeskDonorPick}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="campdesk-expiry" className="text-[11px] font-black text-gray-600">
                      Expiry
                    </label>
                    <input
                      id="campdesk-expiry"
                      type="date"
                      className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                      value={campDeskExpiry}
                      onChange={(e) => setCampDeskExpiry(e.target.value)}
                      disabled={!campDeskDonorPick}
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  className="rounded-xl h-11 w-full sm:w-auto font-semibold"
                  disabled={!campDeskDonorPick}
                  onClick={() => addCampDeskUnit()}
                >
                  Add collected bag
                </Button>
              </PanelStepSection>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <p className="text-[11px] font-black uppercase text-gray-600">Drive units &amp; next steps</p>
                {campDriveUnitsLoading ? <span className="text-[11px] text-gray-500">Loading…</span> : null}
              </div>
              <p className="text-xs text-gray-600 mb-3">
                {(() => {
                  const m: Record<string, number> = {};
                  campDriveUnits.forEach((u: any) => {
                    const g = String(u.bloodGroup);
                    m[g] = (m[g] ?? 0) + 1;
                  });
                  const parts = Object.keys(m)
                    .sort()
                    .map((g) => `${g}: ${m[g]}`);
                  return parts.length ? `By blood group · ${parts.join(" · ")}` : "No bags yet for this drive.";
                })()}
              </p>

              <div className="max-h-[min(48vh,480px)] overflow-y-auto space-y-3">
                {!campDriveUnitsLoading && campDriveUnits.length === 0 ? (
                  <p className="text-sm text-gray-500">Collect the first bag with the form above.</p>
                ) : (
                  campDriveUnits.map((u: any) => {
                    const theme = unitCardTheme(u.status);
                    const isDiscarded = u.status === "DISCARDED";
                    return (
                      <div key={u.id} className={["rounded-xl border p-3 flex flex-wrap justify-between gap-3", theme.card].join(" ")}>
                        <div className={`min-w-0 flex-1 ${isDiscarded ? "text-slate-700" : ""}`}>
                          <p className="font-black text-gray-900 text-sm">
                            {u.bloodGroup}{" "}
                            <span className={[theme.statusBadge, "text-[10px] rounded-md border px-1.5 py-0.5 font-black uppercase inline-block ml-1"].join(
                              " "
                            )}
                            >
                              {u.status}
                            </span>
                          </p>
                          {(u.donorName || u.donorId) && (
                            <p className="text-[12px] text-gray-700 mt-0.5">
                              Donor:{" "}
                              {u.donorId ? (
                                <button
                                  type="button"
                                  className="font-semibold text-primary underline-offset-2 hover:underline"
                                  onClick={() => openDonorDetail(u.donorId)}
                                >
                                  {u.donorName || u.donorId}
                                </button>
                              ) : (
                                u.donorName
                              )}
                            </p>
                          )}
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Barcode: {u.barcode || "—"} · Collected:{" "}
                            {u.collectedAt ? new Date(u.collectedAt).toLocaleString() : "—"}
                          </p>
                        </div>
                        <div className="flex flex-col gap-1.5 shrink-0 w-full sm:w-auto ">
                          {(isKnownBloodUnitStatus(u.status)
                            ? ALLOWED_NEXT_BLOOD_UNIT_STATUSES[u.status as BloodUnitLifecycleStatus]
                            : []
                          ).map((ns) => (
                            <Button
                              key={ns}
                              type="button"
                              variant="outline"
                              className="rounded-lg h-8 text-[11px] font-black px-3"
                              onClick={() => bumpDriveUnitStatus(u.id, ns)}
                            >
                              {unitStatusActionLabel(ns)}
                            </Button>
                          ))}
                          {isKnownBloodUnitStatus(u.status) &&
                            ALLOWED_NEXT_BLOOD_UNIT_STATUSES[u.status as BloodUnitLifecycleStatus].length === 0 && (
                              <p className="text-[10px] font-bold text-gray-500 px-1">Final status.</p>
                            )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:justify-end border-t pt-4 mt-4">
            <Button type="button" variant="outline" className="rounded-xl" onClick={() => setCampDriveOpen(false)}>
              Close workspace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={campEditOpen}
        onOpenChange={(o) => {
          setCampEditOpen(o);
          if (!o) setCampEditSaving(false);
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-black pr-8">Edit camp</DialogTitle>
            <DialogDescription className="text-left text-xs">
              Change timings, venue line, or notes. Leave end empty to clear an end time. Clear description to remove it.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 pt-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="camp-edit-title" className="text-[11px] font-black text-gray-600">
                Title
              </label>
              <input
                id="camp-edit-title"
                aria-label="Edit camp title"
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold text-gray-800"
                value={campEditTitle}
                onChange={(e) => setCampEditTitle(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="camp-edit-start" className="text-[11px] font-black text-gray-600">
                  Start
                </label>
                <input
                  id="camp-edit-start"
                  aria-label="Edit camp start"
                  type="datetime-local"
                  className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold text-gray-800"
                  value={campEditStartAt}
                  onChange={(e) => setCampEditStartAt(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="camp-edit-end" className="text-[11px] font-black text-gray-600">
                  End (optional)
                </label>
                <input
                  id="camp-edit-end"
                  aria-label="Edit camp end"
                  type="datetime-local"
                  className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold text-gray-800"
                  value={campEditEndAt}
                  onChange={(e) => setCampEditEndAt(e.target.value)}
                />
              </div>
            </div>
            <div className="rounded-2xl border border-teal-100 bg-teal-50/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="text-gray-900 font-black text-[11px] uppercase tracking-wide flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-teal-700" />
                  Camp venue (search)
                </Label>
                {activeBank ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-lg h-8 text-[11px] font-black bg-white"
                    onClick={() => {
                      setCampEditLoc(walkinGeoSeedFromBank(activeBank));
                      setCampEditLocNonce((n) => n + 1);
                    }}
                  >
                    Use branch defaults
                  </Button>
                ) : null}
              </div>
              <LocationSelector
                key={`camp-edit-loc-${campEditLocNonce}-${campEditId}`}
                defaultAddress={[campEditLoc.city, campEditLoc.district, campEditLoc.state, "India"].filter(Boolean).join(", ")}
                placeholder="Search area, landmark, PIN…"
                onLocationSelect={(data) =>
                  setCampEditLoc({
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
              <div className="bg-white rounded-xl border border-gray-100 p-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <p className="font-black uppercase text-gray-400">State</p>
                  <p className="font-bold text-gray-900 truncate">{campEditLoc.state || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">District</p>
                  <p className="font-bold text-gray-900 truncate">{campEditLoc.district || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">City</p>
                  <p className="font-bold text-gray-900 truncate">{campEditLoc.city || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">Pin</p>
                  <p className="font-bold text-gray-900 tabular-nums">{campEditLoc.pincode || "—"}</p>
                </div>
                <div className="col-span-2 md:col-span-4">
                  <label htmlFor="camp-edit-village" className="font-black uppercase text-gray-400">
                    Landmark / area (optional)
                  </label>
                  <input
                    id="camp-edit-village"
                    type="text"
                    aria-label="Edit camp landmark"
                    className="mt-1 w-full max-w-md h-8 rounded-lg border border-gray-200 bg-white px-2 text-[12px] font-bold text-gray-900"
                    placeholder="e.g. hall name, sector"
                    value={campEditLoc.village}
                    onChange={(e) =>
                      setCampEditLoc((prev) => ({ ...prev, village: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-3">
              <p className="text-[11px] font-black text-gray-600 mb-0.5">Assign staff (optional)</p>
              <p className="text-[10px] text-gray-500 mb-2 leading-snug">
                Notifications + email when assigned or when time/venue/title/contact/status changes (not banner-only edits).
              </p>
              {campAssignableStaff.length === 0 ? (
                <p className="text-xs text-gray-500 leading-snug">
                  Assignees list loads from your organization (Settings → staff). Solo branches still include the registering user when
                  available.
                </p>
              ) : (
                <div className="flex flex-wrap gap-x-5 gap-y-2.5 max-h-[9rem] overflow-y-auto">
                  {campAssignableStaff.map((u) => (
                    <label key={u.id} className="flex items-center gap-2 text-xs font-semibold text-gray-800 cursor-pointer select-none">
                      <Checkbox
                        checked={campEditAssignedUserIds.includes(u.id)}
                        onCheckedChange={(v) =>
                          setCampEditAssignedUserIds((prev) =>
                            v === true ? Array.from(new Set([...prev, u.id])) : prev.filter((x) => x !== u.id)
                          )
                        }
                      />
                      <span className="leading-tight">{u.fullName}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(9.5rem,30%)] sm:gap-4 sm:items-start">
              <div className="flex flex-col gap-1 min-w-0">
                <label htmlFor="camp-edit-desc" className="text-[11px] font-black text-gray-600">
                  Description
                </label>
                <textarea
                  id="camp-edit-desc"
                  aria-label="Edit camp description"
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 resize-y min-h-[5rem]"
                  value={campEditDescription}
                  onChange={(e) => setCampEditDescription(e.target.value)}
                  placeholder="Optional notes…"
                />
              </div>
              <div className="flex flex-col gap-2 min-w-0">
                <span className="text-[11px] font-black text-gray-600">Banner (optional)</span>
                {campEditBannerImageUrl ? (
                  <div className="relative w-full h-24 sm:h-[5.5rem] rounded-xl border border-gray-200 overflow-hidden bg-gray-100 shrink-0">
                    <img
                      src={sanitizeBannerImageUrl(campEditBannerImageUrl) ?? campEditBannerImageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label="Remove banner image"
                      className="absolute top-1 right-1 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/50 text-white shadow-sm backdrop-blur-[2px] hover:bg-black/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
                      onClick={() => setCampEditBannerImageUrl("")}
                    >
                      <Trash2 className="h-4 w-4 shrink-0" aria-hidden />
                    </button>
                  </div>
                ) : (
                  <CampBannerUploadButton onUploadedUrl={setCampEditBannerImageUrl} />
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="flex-wrap gap-2 sm:justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={campEditSaving}
              onClick={() => setCampEditOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="rounded-xl"
              disabled={campEditSaving}
              onClick={() => saveCampEdit()}
            >
              {campEditSaving ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
