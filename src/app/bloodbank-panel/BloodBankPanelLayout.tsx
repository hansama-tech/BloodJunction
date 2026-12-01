"use client";

import { usePanelLocale, usePanelText } from "@/lib/bloodbank-panel-text";

import { PanelDialogContent, PanelDialogFooter } from "@/components/custom/bloodbank-panel/PanelDialog";
import { PanelState } from "@/components/custom/bloodbank-panel/PanelState";

import React from "react";
import Link from "next/link";
import axios from "axios";
import {
  Building2,
  CalendarHeart,
  CheckCircle2,
  ChevronDown,
  Menu,
  Droplets,
  ExternalLink,
  MapPin,
  Plus,
  Trash2,
  Users,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogDescription,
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
import NotificationMenu from "@/components/custom/NotificationMenu";
import TranslatedText from "@/components/custom/TranslatedText";
import WorkspaceHeader from "@/components/custom/WorkspaceHeader";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { UnitReleaseDetails } from "@/components/custom/bloodbank-panel/UnitReleaseDetails";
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
      <>
        <WorkspaceHeader title={<TranslatedText text="Blood Bank Panel" />} />
        <div className="flex flex-1 items-center justify-center"><CustomLoader /></div>
      </>
    );
  }
  return <BloodBankPanelLayoutBody panel={panel} />;
}

function BloodBankPanelLayoutBody({ panel }: { panel: BloodBankPanelContextValue }) {
  const tr = usePanelText();
  const locale = usePanelLocale();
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

  const closeReceiptPreview = () => {
    setIssuePrintOpen(false);
    setIssueReceiptData(null);
  };

  const navigation = (
    <nav aria-label={tr("Blood bank sections")} className="space-y-1">
      {navItems.map(({ id, label, icon: Icon, disabled }) => (
        <button
          key={id}
          type="button"
          aria-current={tab === id ? "page" : undefined}
          onClick={() => selectPanelTab(id)}
          disabled={disabled}
          className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-700 disabled:opacity-40 ${
            tab === id ? "bg-[#57182d] font-semibold text-white" : "font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950"
          }`}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden />
          {label}
        </button>
      ))}
      <div className="border-t border-slate-200 pt-1">
        <Button asChild variant="ghost" size="sm" className="w-full justify-start gap-2.5 rounded-md px-2.5 text-slate-600">
          <Link href="/add-bloodbank"><Plus className="h-4 w-4" aria-hidden />{" " + tr("Add branch")}</Link>
        </Button>
      </div>
    </nav>
  );

  const ActiveTab = {
    dashboard: DashboardTab, inventory: InventoryTab, requests: RequestsTab,
    donors: DonorsTab, units: UnitsTab, camps: CampsTab, reports: ReportsTab,
    expenses: ExpensesTab, settings: SettingsTab,
  }[tab];
  const branchName = (branch: { organization: string; city?: string }) =>
    [branch.organization, branch.city].filter(Boolean).join(" · ");
  const initials = String(userData?.fullName || userData?.userName || "").trim()
    .split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase() || "BJ";

  return (
    <div lang={locale} className="flex-1 bg-slate-50 text-slate-950">
      <WorkspaceHeader
        sticky
        title={tr("Blood Bank Panel")}
        menu={
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" size="icon" aria-label={tr("Open panel menu")} className="h-9 w-9 shrink-0 lg:hidden">
                <Menu className="h-4 w-4" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[min(18rem,85vw)] overflow-y-auto px-3 py-4" aria-describedby={undefined}>
              <SheetHeader className="mb-3 px-2.5 text-left"><SheetTitle>{tr("Blood Bank Panel")}</SheetTitle></SheetHeader>
              {navigation}
            </SheetContent>
          </Sheet>
        }
        context={
          accessibleBanks.length > 1 ? (
            <label className="flex min-w-0 items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span className="sr-only">{tr("Switch branch")}</span>
              <select
                className="h-9 min-w-0 flex-1 truncate rounded-md border border-slate-200 bg-white px-2 text-sm font-medium text-slate-800 focus-visible:ring-2 focus-visible:ring-primary"
                value={activeBank?.id ?? ""}
                onChange={(event) => setSelectedBankId(event.target.value)}
              >
                {accessibleBanks.map((branch: { id: string; organization: string; city: string }) => (
                  <option key={branch.id} value={branch.id}>{branchName(branch)}</option>
                ))}
              </select>
            </label>
          ) : (
            <p title={activeBank ? branchName(activeBank) : undefined} className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{activeBank ? branchName(activeBank) : tr("No branch selected")}</span>
            </p>
          )
        }
        actions={userId ? <>
          <NotificationMenu enabled />
          <Link href="/profile" className="rounded-full focus-visible:ring-2 focus-visible:ring-primary">
            <span className="sr-only"><TranslatedText text="Profile" /></span>
            <Avatar className="h-9 w-9 border border-rose-100" aria-hidden="true">
              <AvatarFallback className="bg-rose-50 text-xs font-semibold text-primary">{initials}</AvatarFallback>
            </Avatar>
          </Link>
        </> : undefined}
      />
      <div className="mx-auto grid max-w-[1536px] items-start lg:grid-cols-[192px_minmax(0,1fr)]">
        <aside className="sticky top-14 hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-3 pl-3 lg:block">
          <div className="bj-surface p-2">
            {navigation}
          </div>
        </aside>

        <main className="min-w-0 px-3 py-3 sm:px-4">
          <header className="bj-surface mb-3 space-y-2.5 border-t-2 border-t-[#892544] px-3 py-2.5 shadow-sm sm:px-4">
            <h1 className="bj-section-title sm:text-xl">{activeNavLabel}</h1>
            {activeBank && (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-slate-100 pt-2">
                <div className="flex items-center gap-2 text-xs">
                  {activeBank.status && (
                    <span className={`rounded-md px-2 py-1 font-medium ${activeBank.status === "APPROVED" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>
                      {activeBank.status === "APPROVED" ? tr("Approved") : activeBank.status === "PENDING" ? tr("Pending approval") : tr("Rejected")}
                    </span>
                  )}
                  {activeBank.slug && activeBank.status === "APPROVED" && (
                    <Link href={bloodBankPublicPath(activeBank.slug)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-slate-600 hover:underline">
                      {tr("Public profile") + " "}<ExternalLink className="h-3 w-3" aria-hidden />
                    </Link>
                  )}
                </div>
                <div className="grid w-full grid-cols-3 gap-1.5 sm:flex sm:w-auto sm:items-center">
                  <Button type="button" size="sm" variant="outline" className="min-w-0 gap-1 whitespace-normal rounded-md px-1.5 text-xs leading-tight sm:gap-1.5 sm:px-2.5 sm:text-sm" onClick={openWalkinDialog}>
                    <UserPlus className="h-4 w-4" aria-hidden />{" " + tr("Add donor")}
                  </Button>
                  <BarcodeScanButton className="min-w-0 gap-1 whitespace-normal rounded-md px-1.5 text-xs leading-tight sm:gap-1.5 sm:px-2.5 sm:text-sm" label={tr("Find bag")} onScan={panel.openUnitLookup} />
                  <Button type="button" size="sm" className="min-w-0 gap-1 whitespace-normal rounded-md px-1.5 text-xs leading-tight sm:gap-1.5 sm:px-2.5 sm:text-sm" onClick={() => openIssueDialog()}>
                    <Droplets className="h-4 w-4" aria-hidden />{" " + tr("Issue blood")}
                  </Button>
                </div>
              </div>
            )}
          </header>
          {panel.branchesError ? (
            <PanelState retry={panel.fetchAccessible}>{tr("Could not load branches.")}</PanelState>
          ) : panel.branchesLoading && !activeBank ? (
            <PanelState loading>{tr("Loading branches…")}</PanelState>
          ) : <ActiveTab key={tab === "expenses" ? activeBank?.id : undefined} />}
        </main>
      </div>

      <Dialog
        open={issueDialogOpen}
        onOpenChange={(o) => {
          if (!o) closeIssueDialog();
          else setIssueDialogOpen(true);
        }}
      >
        <PanelDialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="pr-6 text-lg font-semibold">{tr("Issue blood")}</DialogTitle>
            <DialogDescription className="text-left">{tr("Select the bags to issue and create a numbered receipt.")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-sm font-bold text-gray-800">{tr("Units to issue")}</Label>
              {issueMode === "request" && issueSelectedRequest && (
                <p className="text-xs text-slate-600">{tr("Select bags that match the blood group on this request.")}</p>
              )}
              {panel.issueUnitsLoading ? (
                <p role="status" className="text-sm text-slate-600">{tr("Loading bags…")}</p>
              ) : panel.issueUnitsError ? (
                <div className="flex items-center justify-between gap-2 rounded-md border border-rose-200 px-2.5 py-1.5">
                  <p role="alert" className="text-sm text-rose-800">{tr("Could not load bags.")}</p>
                  <Button type="button" size="sm" variant="outline" onClick={panel.retryIssueUnits}>{tr("Retry")}</Button>
                </div>
              ) : availableUnitsForIssue.length === 0 ? (
                <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                  {tr("No AVAILABLE units. Move units to Available first.")}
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
                        disabled={issueMode === "request" && !!issueSelectedRequest && u.bloodGroup !== issueSelectedRequest.bloodGroup && !issueSelectedUnitIds.includes(u.id)}
                        onChange={() => toggleIssueUnit(u.id)}
                      />
                      <span className="font-bold text-gray-900">{u.bloodGroup}</span>
                      <span className="text-gray-600">{u.barcode || tr("no barcode")}</span>
                      {u.donorName ? <span className="text-gray-500 truncate">• {u.donorName}</span> : null}
                    </label>
                  ))}
                </div>
              )}
              {issueSelectedUnitIds.length > 0 ? (
                <p className="text-xs font-bold text-gray-600">{issueSelectedUnitIds.length}{" " + tr("unit(s) selected")}</p>
              ) : null}
              {issueMode === "request" && issueExpectedUnits != null ? (
                <p className="text-xs text-gray-600">
                  {tr("Remaining on request:") + " "}<span className="font-bold text-gray-900">{issueExpectedUnits}{" " + tr("unit(s)")}</span>
                </p>
              ) : null}
              {issueUnitCountMismatch ? (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-medium">
                  {tr("Select at most") + " "}{issueExpectedUnits}{" " + tr("unit(s) to stay within this request’s remaining quantity.")}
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
                {tr("From request")}
              </Button>
              <Button
                type="button"
                variant={issueMode === "manual" ? "default" : "outline"}
                className="rounded-xl"
                onClick={() => setIssueMode("manual")}
              >
                {tr("Manual entry")}
              </Button>
            </div>

            {issueMode === "request" ? (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="issue-request-select" className="text-sm font-bold text-gray-800">
                    {tr("Blood request")}
                  </Label>
                  {requestsLoading ? (
                    <p className="text-sm text-gray-600">{tr("Loading requests…")}</p>
                  ) : issueableRequests.length === 0 ? (
                    <p className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                      {tr("No open or claimed requests. Use manual entry, or claim a request under the Requests tab first.")}
                    </p>
                  ) : (
                    <select
                      id="issue-request-select"
                      aria-label={tr("Blood request for issue")}
                      className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm font-bold text-gray-900"
                      value={issueRequestId}
                      onChange={(e) => setIssueRequestId(e.target.value)}
                    >
                      <option value="">{tr("Select patient request…")}</option>
                      {issueableRequests.map((r: any) => (
                        <option key={r.id} value={r.id}>
                          {r.patientName} — {r.bloodGroup}{" " + tr("— needs") + " "}{r.bloodQuantity || "?"} — {r.city}
                          {r.stage === "OPEN" ? tr(" (open)") : tr(" (claimed)")}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                {issueRequestId ? (
                  <div className="rounded-xl bg-gray-50 border border-gray-100 px-4 py-3 text-sm space-y-1">
                    <p>
                      <span className="font-bold text-gray-700">{tr("Patient:")}</span> {issuePatientName || "—"}
                    </p>
                    <p>
                      <span className="font-bold text-gray-700">{tr("Doctor:")}</span> {issueDoctorName || "—"}
                    </p>
                    <p>
                      <span className="font-bold text-gray-700">{tr("Hospital:")}</span> {issueHospitalName || "—"}
                    </p>
                    <p>
                      <span className="font-bold text-gray-700">{tr("Units needed:")}</span>{" "}
                      {issueSelectedRequest?.bloodQuantity || "—"}
                      {issueExpectedUnits != null ? (
                        <span className="text-gray-600"> · {issueExpectedUnits}{" " + tr("remaining")}</span>
                      ) : null}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="issue-patient" className="text-sm font-bold text-gray-800">
                    {tr("Patient name *")}
                  </Label>
                  <input
                    id="issue-patient"
                    className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                    placeholder={tr("e.g. Ramesh Patel")}
                    value={issuePatientName}
                    onChange={(e) => setIssuePatientName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="issue-doctor" className="text-sm font-bold text-gray-800">
                    {tr("Doctor")}
                  </Label>
                  <input
                    id="issue-doctor"
                    className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                    placeholder={tr("Dr. name")}
                    value={issueDoctorName}
                    onChange={(e) => setIssueDoctorName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="issue-hospital" className="text-sm font-bold text-gray-800">
                    {tr("Hospital")}
                  </Label>
                  <input
                    id="issue-hospital"
                    className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                    placeholder={tr("Hospital / address")}
                    value={issueHospitalName}
                    onChange={(e) => setIssueHospitalName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 border-t border-gray-100 pt-4">
              <div className="space-y-2">
                <Label htmlFor="issue-collector" className="text-sm font-bold text-gray-800">
                  {tr("Collector name")}
                </Label>
                <input
                  id="issue-collector"
                  className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                  placeholder={tr("Who collected from bank")}
                  value={issueCollectorName}
                  onChange={(e) => setIssueCollectorName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="issue-collector-mobile" className="text-sm font-bold text-gray-800">
                  {tr("Collector mobile")}
                </Label>
                <input
                  id="issue-collector-mobile"
                  className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                  placeholder={tr("Mobile")}
                  value={issueCollectorMobile}
                  onChange={(e) => setIssueCollectorMobile(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="issue-testing" className="text-sm font-bold text-gray-800">
                  {tr("Testing charges (optional)")}
                </Label>
                <input
                  id="issue-testing"
                  className="w-full h-11 rounded-xl border border-gray-200 px-4 text-sm font-bold text-gray-900"
                  placeholder={tr("e.g. ₹500 or as per policy")}
                  value={issueTestingCharges}
                  onChange={(e) => setIssueTestingCharges(e.target.value)}
                />
              </div>
            </div>
          </div>

          <PanelDialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" className="rounded-xl" onClick={closeIssueDialog}>
              {tr("Cancel")}
            </Button>
            <Button
              type="button"
              className="rounded-xl"
              onClick={confirmIssueUnit}
              disabled={issueSaving || panel.issueUnitsLoading || panel.issueUnitsError || issueSelectedUnitIds.length === 0 || issueUnitCountMismatch || (issueMode === "request" && !issueRequestId)}
            >
              {issueSaving ? tr("Saving…") : tr("Create receipt & issue")}
            </Button>
          </PanelDialogFooter>
        </PanelDialogContent>
      </Dialog>

      <Dialog open={issuePrintOpen && Boolean(issueReceiptData)} onOpenChange={(open) => {
        if (!open) closeReceiptPreview();
      }}>
        {issueReceiptData && (
          <PanelDialogContent className="max-w-3xl">
            <DialogHeader className="pr-7 text-left">
              <DialogTitle>{tr("Issue receipt")}</DialogTitle>
              <DialogDescription>{tr("Receipt") + " "}{issueReceiptData.receiptNumber}</DialogDescription>
            </DialogHeader>
            <BloodIssueReceiptPrint
              receipt={issueReceiptData}
              lang={issueReceiptLang}
              layout={issueReceiptPrintLayout}
              onLangChange={setIssueReceiptLang}
              onLayoutChange={setIssueReceiptPrintLayout}
              onClose={closeReceiptPreview}
            />
          </PanelDialogContent>
        )}
      </Dialog>

      <Dialog open={donorDetailOpen} onOpenChange={(o) => (!o ? closeDonorDetail() : setDonorDetailOpen(true))}>
        <PanelDialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black pr-6">
              {donorDetailLoading ? tr("Loading…") : donorDetail?.fullName || tr("Donor details")}
            </DialogTitle>
            <DialogDescription className="text-left">
              {tr("Same district as this branch. Registry record read-only preview.")}
            </DialogDescription>
          </DialogHeader>
          {donorDetailLoading ? (
            <p className="text-sm text-gray-600 py-6">{tr("Fetching donor profile…")}</p>
          ) : donorDetailError ? (
            <p className="text-sm text-red-700 font-semibold py-4">{donorDetailError}</p>
          ) : donorDetail ? (
            <div className="space-y-0 text-sm divide-y divide-gray-100 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start border-0 border-b border-gray-100">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">{tr("Blood group")}</span>
                <span className="font-bold text-gray-900">{donorDetail.bloodGroup}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">{tr("Mobile")}</span>
                <span className="font-bold text-gray-900">{donorDetail.mobileNo ?? "—"}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">{tr("Email")}</span>
                <span className="font-bold text-gray-900 break-all">{donorDetail.email ?? "—"}</span>
              </div>
              {(donorDetail.registryUserName || donorDetail.registryEmail) && (
                <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                  <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">{tr("Account")}</span>
                  <span className="font-bold text-gray-900 break-all">
                    {donorDetail.registryUserName ? `@${donorDetail.registryUserName}` : null}
                    {donorDetail.registryUserName && donorDetail.registryEmail ? " · " : null}
                    {donorDetail.registryEmail ?? ""}
                  </span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">{tr("Gender / DOB")}</span>
                <span className="font-bold text-gray-900">
                  {donorDetail.gender ?? "—"}
                  {donorDetail.birthDate ? ` · ${donorDetail.birthDate}` : ""}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">{tr("Weight")}</span>
                <span className="font-bold text-gray-900">{donorDetail.weight ?? "—"}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">{tr("Area")}</span>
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
                  <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">{tr("Full address")}</span>
                  <span className="font-bold text-gray-900">{donorDetail.fullAddress}</span>
                </div>
              ) : null}
              <div className="grid grid-cols-1 sm:grid-cols-[128px_1fr] gap-1 py-2.5 items-start">
                <span className="text-[11px] font-black uppercase tracking-wide text-gray-500 pt-0.5">{tr("Donation rhythm")}</span>
                <span className="font-bold text-gray-900">
                  {tr("Last:") + " "}{donorDetail.lastDonationDate || "—"}
                  {donorDetail.intervalEligible === false && donorDetail.coolingOffUntil
                    ? tr(" · Cool until {0}", [donorDetail.coolingOffUntil])
                    : donorDetail.intervalEligible
                      ? tr(" · Interval OK")
                      : ""}
                  {donorDetail.isAvailable === false ? tr(" · Flagged not available") : ""}
                </span>
              </div>
            </div>
          ) : null}
          {!donorDetailLoading && donorDetail?.mobileNo && (
            <PanelDialogFooter className="flex-wrap gap-2 sm:justify-start pt-4">
              <Button variant="outline" className="rounded-xl" asChild>
                <a href={`tel:${donorDetail.mobileNo}`}>{tr("Call")}</a>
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
            </PanelDialogFooter>
          )}
        </PanelDialogContent>
      </Dialog>

      <Dialog
        open={walkinOpen}
        onOpenChange={(o) => {
          setWalkinOpen(o);
          if (!o) resetWalkinForm();
        }}
      >
        <PanelDialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-black pr-8">{tr("Walk-in donor")}</DialogTitle>
            <DialogDescription className="text-left text-xs">
              {tr("Address defaults to this branch; search India (same state) if the donor lives elsewhere. Saves donor in chosen district.")}
              <span className="font-semibold text-gray-900">{" " + tr("If you fill email:")}</span>{" " + tr("matching login → donor is linked + email notice; new email → BloodJunction") + " "}<span className="font-semibold">{tr("User")}</span>{" " + tr("is created, random password sent by email (change after login). No email → donor only, no login. Same blood group as the unit bag. Then") + " "}<span className="font-semibold">{tr("Add unit")}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm">
            <div className="sm:col-span-2 flex flex-col gap-1">
              <label htmlFor="walkin-full" className="text-[11px] font-black text-gray-600">
                {tr("Full name")}
              </label>
              <input
                id="walkin-full"
                aria-label={tr("Walk-in full name")}
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinFullName}
                onChange={(e) => setWalkinFullName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="walkin-mobile" className="text-[11px] font-black text-gray-600">
                {tr("Mobile") + " "}<span className="font-bold text-red-600">*</span>
              </label>
              <input
                id="walkin-mobile"
                aria-label={tr("Walk-in mobile")}
                required
                autoComplete="tel"
                placeholder={tr("10-digit number")}
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinMobile}
                onChange={(e) => setWalkinMobile(e.target.value)}
                inputMode="tel"
              />
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label htmlFor="walkin-email" className="text-[11px] font-black text-gray-600">
                {tr("Email (optional · enables app account)")}
              </label>
              <input
                id="walkin-email"
                type="email"
                aria-label={tr("Walk-in email for account link or create")}
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinEmail}
                onChange={(e) => setWalkinEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="walkin-bg" className="text-[11px] font-black text-gray-600">
                {tr("Blood group")}
              </label>
              <select
                id="walkin-bg"
                aria-label={tr("Walk-in blood group")}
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
                {tr("Gender")}
              </label>
              <select
                id="walkin-gender"
                aria-label={tr("Walk-in gender")}
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinGender}
                onChange={(e) => setWalkinGender(e.target.value)}
              >
                <option value="">{tr("Choose")}</option>
                <option value="Male">{tr("Male")}</option>
                <option value="Female">{tr("Female")}</option>
                <option value="Other">{tr("Other")}</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="walkin-dob" className="text-[11px] font-black text-gray-600">
                {tr("Birth date")}
              </label>
              <input
                id="walkin-dob"
                type="date"
                aria-label={tr("Walk-in birth date")}
                className="h-10 rounded-xl border border-gray-200 px-3 font-bold text-gray-800"
                value={walkinBirthDate}
                onChange={(e) => setWalkinBirthDate(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="walkin-weight" className="text-[11px] font-black text-gray-600">
                {tr("Weight (e.g. 65 kg)")}
              </label>
              <input
                id="walkin-weight"
                aria-label={tr("Walk-in weight")}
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
                  {tr("Donor address (search or branch default)")}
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
                    {tr("Use branch defaults")}
                  </Button>
                ) : null}
              </div>
              {activeBank ? (
                <LocationSelector panel
                  key={`walkin-loc-${walkinLocNonce}`}
                  defaultAddress={[activeBank.city, activeBank.district, activeBank.state, "India"].filter(Boolean).join(", ")}
                  placeholder={tr("Search village, town, district…")}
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
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />{" " + tr("Same workflow as donate-blood forms. Selected state must match this branch (")}{activeBank?.state}{tr("); district/city can change.")}
              </p>
              <div className="bg-white rounded-xl border border-gray-100 p-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <p className="font-black uppercase text-gray-400">{tr("State")}</p>
                  <p className="font-bold text-gray-900 truncate">{walkinLoc.state || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">{tr("District")}</p>
                  <p className="font-bold text-gray-900 truncate">{walkinLoc.district || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">{tr("City")}</p>
                  <p className="font-bold text-gray-900 truncate">{walkinLoc.city || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">Pin</p>
                  <p className="font-bold text-gray-900 tabular-nums">{walkinLoc.pincode || "—"}</p>
                </div>
                <div className="col-span-2 md:col-span-4">
                  <label htmlFor="walkin-village" className="font-black uppercase text-gray-400">
                    {tr("Area / village")}
                  </label>
                  <input
                    id="walkin-village"
                    type="text"
                    aria-label={tr("Donor area or village")}
                    className="mt-1 w-full max-w-md h-8 rounded-lg border border-gray-200 bg-white px-2 text-[12px] font-bold text-gray-900 placeholder:font-semibold placeholder:text-gray-400"
                    placeholder={tr("Refine area (optional)")}
                    value={walkinLoc.village}
                    onChange={(e) =>
                      setWalkinLoc((prev) => ({ ...prev, village: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>
          <PanelDialogFooter className="flex-wrap gap-2 sm:justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              onClick={() => {
                setWalkinOpen(false);
                resetWalkinForm();
              }}
            >
              {tr("Cancel")}
            </Button>
            <Button
              type="button"
              className="rounded-xl"
              disabled={walkinSubmitting}
              onClick={() => submitWalkInDonor()}
            >
              {walkinSubmitting ? tr("Saving…") : tr("Save & link donor")}
            </Button>
          </PanelDialogFooter>
        </PanelDialogContent>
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
        <PanelDialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-black pr-8">{tr("Camp drive — collect & advance")}</DialogTitle>
            <DialogDescription className="text-left text-xs space-y-2 pt-1">
              {campDriveCamp ? (
                <>
                  <p className="font-black text-gray-900 text-sm">{campDriveCamp.title}</p>
                  <p className="text-gray-600">
                    {campDriveCamp.startAt ? new Date(campDriveCamp.startAt).toLocaleString(locale) : "—"}{" " + tr("· Status:")}{" "}
                    <span className="font-bold">{tr(campDriveCamp.status)}</span>
                  </p>
                  <p className="text-gray-700">{campDriveCamp.address || `${campDriveCamp.city}, ${campDriveCamp.district}`}</p>
                </>
              ) : null}
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-950 leading-snug">
                {tr("New bags are saved as") + " "}<strong>{tr("Collected")}</strong>{tr(". Branch") + " "}<strong>{tr("stock counts")}</strong>{" " + tr("only change when you mark")}{" "}
                <strong>{tr("Available")}</strong>{" " + tr("(after Testing). Continue the same pathway as branch units — just scoped to this drive.")}
              </div>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 mt-5">
            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 space-y-4">
              <p className="text-sm font-black text-gray-900">{tr("Collect bag at drive")}</p>

              <PanelStepSection step={1} title={tr("Donor")} required className="bg-white">
                <div className="flex flex-wrap gap-2 items-end">
                  <div className="flex flex-col gap-1 flex-1 w-full sm:w-auto ">
                    <label htmlFor="campdesk-donor-q" className="text-[10px] font-black text-gray-500">
                      {tr("Search")}
                    </label>
                    <input
                      id="campdesk-donor-q"
                      className="h-10 w-full rounded-xl border border-gray-200 px-3 text-sm font-bold text-gray-800"
                      value={campDeskDonorQuery}
                      onChange={(e) => setCampDeskDonorQuery(e.target.value)}
                      placeholder={tr("Name, mobile, email…")}
                      autoComplete="off"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-black text-gray-500">{tr("Pool")}</label>
                    <select
                      aria-label={tr("Camp drive donor pool filter")}
                      className="h-10 w-full sm:w-auto rounded-xl border border-gray-200 px-3 text-xs font-black text-gray-800"
                      value={campDeskPool}
                      onChange={(e) => setCampDeskPool(e.target.value as "all" | "ready" | "soon")}
                    >
                      {UNIT_DONOR_POOL.map((o) => (
                        <option key={`cd-${o.value}`} value={o.value}>
                          {tr(o.label)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-black text-gray-500">{tr("Radius")}</label>
                    <select
                      aria-label={tr("Camp drive donor search radius")}
                      className="h-10 w-full sm:w-auto rounded-xl border border-gray-200 px-3 text-xs font-black text-gray-800"
                      value={campDeskKm}
                      onChange={(e) => setCampDeskKm(e.target.value)}
                    >
                      {RADIUS_OPTIONS.map((o) => (
                        <option key={`cdr-${o.value || "none"}`} value={o.value}>
                          {tr(o.label)}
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
                    {tr("Walk‑in")}
                  </Button>
                </div>
                {campDeskDonorLoading ? <p className="text-[11px] text-gray-500">{tr("Searching…")}</p> : null}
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
                  <p className="text-[11px] text-gray-500">{tr("No registry matches.")}</p>
                ) : null}
                {campDeskDonorPick ? (
                  <div className="flex flex-wrap gap-2 items-center text-[11px] font-bold">
                    {tr("Linked:")}{" "}
                    <button type="button" className="text-primary underline underline-offset-2" onClick={() => openDonorDetail(campDeskDonorPick.id)}>
                      {campDeskDonorPick.fullName}
                    </button>
                    <Button type="button" variant="outline" size="sm" className="h-7 text-[11px]" onClick={() => setCampDeskDonorPick(null)}>
                      {tr("Clear")}
                    </Button>
                  </div>
                ) : null}
              </PanelStepSection>

              <PanelStepSection step={2} title={tr("Bag details")} disabled={!campDeskDonorPick} className="bg-white">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-end">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="campdesk-bg" className="text-[11px] font-black text-gray-600">
                      {tr("Group")}
                    </label>
                    <select
                      id="campdesk-bg"
                      aria-label={tr("Drive unit blood group")}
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
                      {tr("Barcode")}
                    </label>
                    <input
                      id="campdesk-barcode"
                      className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                      value={campDeskBarcode}
                      onChange={(e) => setCampDeskBarcode(e.target.value)}
                      placeholder={tr("optional")}
                      disabled={!campDeskDonorPick}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="campdesk-expiry" className="text-[11px] font-black text-gray-600">
                      {tr("Expiry")}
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
                  {tr("Add collected bag")}
                </Button>
              </PanelStepSection>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                <p className="text-[11px] font-black uppercase text-gray-600">{tr("Drive units & next steps")}</p>
                {campDriveUnitsLoading ? <span className="text-[11px] text-gray-500">{tr("Loading…")}</span> : null}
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
                  <p className="text-sm text-gray-500">{tr("Collect the first bag with the form above.")}</p>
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
                              {tr(u.status)}
                            </span>
                          </p>
                          {(u.donorName || u.donorId) && (
                            <p className="text-[12px] text-gray-700 mt-0.5">
                              {tr("Donor:")}{" "}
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
                            {tr("Barcode:") + " "}{u.barcode || "—"}{" " + tr("· Collected:")}{" "}
                            {u.collectedAt ? new Date(u.collectedAt).toLocaleString(locale) : "—"}
                          </p>
                          {u.updatedByUser?.fullName && (
                            <p className="mt-1 text-xs text-slate-600">{tr("Updated by") + " "}{u.updatedByUser.fullName} · {new Date(u.updatedAt).toLocaleString(locale)}</p>
                          )}
                          {u.status !== "ISSUED" && u.status !== "DISCARDED" && (
                            <UnitReleaseDetails
                              key={u.updatedAt}
                              testStatus={u.testStatus}
                              expiryDate={u.expiryDate}
                              onSave={(details) => bumpDriveUnitStatus(u.id, u.status, details)}
                            />
                          )}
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
                              <p className="text-[10px] font-bold text-gray-500 px-1">{tr("Final status.")}</p>
                            )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <PanelDialogFooter className="gap-2 sm:justify-end border-t pt-4 mt-4">
            <Button type="button" variant="outline" className="rounded-xl" onClick={() => setCampDriveOpen(false)}>
              {tr("Close workspace")}
            </Button>
          </PanelDialogFooter>
        </PanelDialogContent>
      </Dialog>

      <Dialog
        open={campEditOpen}
        onOpenChange={(o) => {
          setCampEditOpen(o);
          if (!o) setCampEditSaving(false);
        }}
      >
        <PanelDialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-black pr-8">{tr("Edit camp")}</DialogTitle>
            <DialogDescription className="text-left text-xs">
              {tr("Change timings, venue line, or notes. Leave end empty to clear an end time. Clear description to remove it.")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 pt-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="camp-edit-title" className="text-[11px] font-black text-gray-600">
                {tr("Title")}
              </label>
              <input
                id="camp-edit-title"
                aria-label={tr("Edit camp title")}
                className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold text-gray-800"
                value={campEditTitle}
                onChange={(e) => setCampEditTitle(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="camp-edit-start" className="text-[11px] font-black text-gray-600">
                  {tr("Start")}
                </label>
                <input
                  id="camp-edit-start"
                  aria-label={tr("Edit camp start")}
                  type="datetime-local"
                  className="h-10 rounded-xl border border-gray-200 px-3 text-sm font-bold text-gray-800"
                  value={campEditStartAt}
                  onChange={(e) => setCampEditStartAt(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="camp-edit-end" className="text-[11px] font-black text-gray-600">
                  {tr("End (optional)")}
                </label>
                <input
                  id="camp-edit-end"
                  aria-label={tr("Edit camp end")}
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
                  {tr("Camp venue (search)")}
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
                    {tr("Use branch defaults")}
                  </Button>
                ) : null}
              </div>
              <LocationSelector panel
                key={`camp-edit-loc-${campEditLocNonce}-${campEditId}`}
                defaultAddress={[campEditLoc.city, campEditLoc.district, campEditLoc.state, "India"].filter(Boolean).join(", ")}
                placeholder={tr("Search area, landmark, PIN…")}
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
                  <p className="font-black uppercase text-gray-400">{tr("State")}</p>
                  <p className="font-bold text-gray-900 truncate">{campEditLoc.state || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">{tr("District")}</p>
                  <p className="font-bold text-gray-900 truncate">{campEditLoc.district || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">{tr("City")}</p>
                  <p className="font-bold text-gray-900 truncate">{campEditLoc.city || "—"}</p>
                </div>
                <div>
                  <p className="font-black uppercase text-gray-400">Pin</p>
                  <p className="font-bold text-gray-900 tabular-nums">{campEditLoc.pincode || "—"}</p>
                </div>
                <div className="col-span-2 md:col-span-4">
                  <label htmlFor="camp-edit-village" className="font-black uppercase text-gray-400">
                    {tr("Landmark / area (optional)")}
                  </label>
                  <input
                    id="camp-edit-village"
                    type="text"
                    aria-label={tr("Edit camp landmark")}
                    className="mt-1 w-full max-w-md h-8 rounded-lg border border-gray-200 bg-white px-2 text-[12px] font-bold text-gray-900"
                    placeholder={tr("e.g. hall name, sector")}
                    value={campEditLoc.village}
                    onChange={(e) =>
                      setCampEditLoc((prev) => ({ ...prev, village: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-3">
              <p className="text-[11px] font-black text-gray-600 mb-0.5">{tr("Assign staff (optional)")}</p>
              <p className="text-[10px] text-gray-500 mb-2 leading-snug">
                {tr("Notifications + email when assigned or when time/venue/title/contact/status changes (not banner-only edits).")}
              </p>
              {campAssignableStaff.length === 0 ? (
                <p className="text-xs text-gray-500 leading-snug">
                  {tr("Assignees list loads from your organization (Settings → staff). Solo branches still include the registering user when available.")}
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
                  {tr("Description")}
                </label>
                <textarea
                  id="camp-edit-desc"
                  aria-label={tr("Edit camp description")}
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-800 resize-y min-h-[5rem]"
                  value={campEditDescription}
                  onChange={(e) => setCampEditDescription(e.target.value)}
                  placeholder={tr("Optional notes…")}
                />
              </div>
              <div className="flex flex-col gap-2 min-w-0">
                <span className="text-[11px] font-black text-gray-600">{tr("Banner (optional)")}</span>
                {campEditBannerImageUrl ? (
                  <div className="relative w-full h-24 sm:h-[5.5rem] rounded-xl border border-gray-200 overflow-hidden bg-gray-100 shrink-0">
                    <img
                      src={sanitizeBannerImageUrl(campEditBannerImageUrl) ?? campEditBannerImageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label={tr("Remove banner image")}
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
          <PanelDialogFooter className="flex-wrap gap-2 sm:justify-end pt-4">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={campEditSaving}
              onClick={() => setCampEditOpen(false)}
            >
              {tr("Cancel")}
            </Button>
            <Button
              type="button"
              className="rounded-xl"
              disabled={campEditSaving}
              onClick={() => saveCampEdit()}
            >
              {campEditSaving ? tr("Saving…") : tr("Save changes")}
            </Button>
          </PanelDialogFooter>
        </PanelDialogContent>
      </Dialog>
    </div>
  );
}
