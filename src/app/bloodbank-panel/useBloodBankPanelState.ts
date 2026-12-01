"use client";

import { usePanelText } from "@/lib/bloodbank-panel-text";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { toast } from "@/components/ui/use-toast";
import { bearerAuthHeaders, getJwtFromCookie, hasClientAuthSession } from "@/lib/client-auth";
import {
  ALLOWED_NEXT_BLOOD_UNIT_STATUSES,
  type BloodUnitLifecycleStatus,
  bloodUnitReleaseError,
  BLOOD_UNIT_RELEASE_ERRORS,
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
  Wallet,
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

import type { PanelTab, RequestView, UnitExpiryFilter, WalkinGeo } from "./panel-types";
import {
  walkinGeoSeedFromBank,
  isoToDatetimeLocalValue,
  campVenueAddressLine,
  RADIUS_OPTIONS,
  UNIT_DONOR_POOL,
  unitCardTheme,
} from "./panel-constants";

export function useBloodBankPanelState() {
  const tr = usePanelText();
  const router = useRouter();
  const [tab, setTab] = useState<PanelTab>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const [userData, setUserData] = useState<any>(null);
  const [openRequests, setOpenRequests] = useState<any[]>([]);
  const [claimedRequests, setClaimedRequests] = useState<any[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestView, setRequestView] = useState<RequestView>("open");
  const [requestsError, setRequestsError] = useState(false);
  const [updatingRequestId, setUpdatingRequestId] = useState("");
  const requestFetch = useRef(0);
  const [donorsLoading, setDonorsLoading] = useState(false);
  const [donorsError, setDonorsError] = useState(false);
  const donorFetch = useRef(0);
  const [donors, setDonors] = useState<any[]>([]);
  const [donorBloodGroup, setDonorBloodGroup] = useState<string>("");
  /** When true, API filters isAvailable && 90-day (configurable) rest since last donation */
  const [onlyReadyToContactDonors, setOnlyReadyToContactDonors] = useState(true);
  const [donorRestDays, setDonorRestDays] = useState(90);
  const [donorRadiusKm, setDonorRadiusKm] = useState<string>("");
  const [openRequestsRadiusKm, setOpenRequestsRadiusKm] = useState<string>("");
  const [donorGeoHint, setDonorGeoHint] = useState<string | null>(null);
  const [openRequestsGeoHint, setOpenRequestsGeoHint] = useState<string | null>(null);
  const [openRequestsListUsedKmSort, setOpenRequestsListUsedKmSort] = useState(false);

  const [unitsLoading, setUnitsLoading] = useState(false);
  const [units, setUnits] = useState<any[]>([]);
  const [unitsError, setUnitsError] = useState(false);
  const [unitListBarcode, setUnitListBarcode] = useState("");
  const [unitListPendingTest, setUnitListPendingTest] = useState(false);
  const [unitListIssueable, setUnitListIssueable] = useState(false);
  const [issueUnits, setIssueUnits] = useState<any[]>([]);
  const [issueSeedUnit, setIssueSeedUnit] = useState<any>(null);
  const [issueUnitsLoading, setIssueUnitsLoading] = useState(false);
  const [issueUnitsError, setIssueUnitsError] = useState(false);
  const [issueUnitsAttempt, setIssueUnitsAttempt] = useState(0);
  const unitFetch = useRef(0);
  const [unitListStatus, setUnitListStatus] = useState<string>("");
  const [unitListBloodGroup, setUnitListBloodGroup] = useState<string>("");
  const [unitListExpiryFilter, setUnitListExpiryFilter] = useState<UnitExpiryFilter>("all");
  const [unitBloodGroup, setUnitBloodGroup] = useState<string>("O+");
  const [unitBarcode, setUnitBarcode] = useState<string>("");
  const [unitExpiry, setUnitExpiry] = useState<string>("");
  const [unitListCampId, setUnitListCampId] = useState("");
  const [campDriveOpen, setCampDriveOpen] = useState(false);
  const [campDriveCamp, setCampDriveCamp] = useState<any>(null);
  const [campDriveUnits, setCampDriveUnits] = useState<any[]>([]);
  const [campDriveUnitsLoading, setCampDriveUnitsLoading] = useState(false);
  const [campDeskBloodGroup, setCampDeskBloodGroup] = useState("O+");
  const [campDeskBarcode, setCampDeskBarcode] = useState("");
  const [campDeskExpiry, setCampDeskExpiry] = useState("");
  const [campDeskDonorQuery, setCampDeskDonorQuery] = useState("");
  const [campDeskDonorDebounced, setCampDeskDonorDebounced] = useState("");
  const [campDeskDonorSuggestions, setCampDeskDonorSuggestions] = useState<any[]>([]);
  const [campDeskDonorLoading, setCampDeskDonorLoading] = useState(false);
  const [campDeskDonorPick, setCampDeskDonorPick] = useState<{
    id: string;
    fullName: string;
    bloodGroup?: string;
    isAvailable?: boolean;
    intervalEligible?: boolean;
    coolingOffUntil?: string | null;
  } | null>(null);
  const [campDeskPool, setCampDeskPool] = useState<"all" | "ready" | "soon">("all");
  const [campDeskKm, setCampDeskKm] = useState<string>("");
  const [unitFiltersExpanded, setUnitFiltersExpanded] = useState(false);
  const [requestsFiltersExpanded, setRequestsFiltersExpanded] = useState(false);
  const [donorsFiltersExpanded, setDonorsFiltersExpanded] = useState(false);
  const [unitDonorQuery, setUnitDonorQuery] = useState("");
  const [unitDonorQueryDebounced, setUnitDonorQueryDebounced] = useState("");
  const [unitDonorSuggestions, setUnitDonorSuggestions] = useState<any[]>([]);
  const [unitDonorSearchLoading, setUnitDonorSearchLoading] = useState(false);
  const [unitDonorSearchKm, setUnitDonorSearchKm] = useState("");
  const [unitDonorPool, setUnitDonorPool] = useState<"all" | "ready" | "soon">("all");
  const [unitDonorPick, setUnitDonorPick] = useState<{
    id: string;
    fullName: string;
    bloodGroup?: string;
    isAvailable?: boolean;
    intervalEligible?: boolean;
    coolingOffUntil?: string | null;
  } | null>(null);

  const [unitListSearch, setUnitListSearch] = useState("");
  const [highlightUnitId, setHighlightUnitId] = useState<string | null>(null);
  const [linkDonorUnit, setLinkDonorUnit] = useState<any | null>(null);
  const [linkDonorQuery, setLinkDonorQuery] = useState("");
  const [linkDonorQueryDebounced, setLinkDonorQueryDebounced] = useState("");
  const [linkDonorSuggestions, setLinkDonorSuggestions] = useState<any[]>([]);
  const [linkDonorSearchLoading, setLinkDonorSearchLoading] = useState(false);
  const [linkDonorPick, setLinkDonorPick] = useState<{
    id: string;
    fullName: string;
    bloodGroup?: string;
  } | null>(null);
  const [linkDonorSaving, setLinkDonorSaving] = useState(false);

  const [campsLoading, setCampsLoading] = useState(false);
  const [campsError, setCampsError] = useState(false);
  const campFetch = useRef(0);
  const [camps, setCamps] = useState<any[]>([]);
  const [upcomingCampsOnly, setUpcomingCampsOnly] = useState(false);
  const [campTitle, setCampTitle] = useState("");
  const [campStartAt, setCampStartAt] = useState("");
  const [campEndAt, setCampEndAt] = useState("");
  const [campLoc, setCampLoc] = useState<WalkinGeo>({
    state: "",
    district: "",
    city: "",
    pincode: "",
    village: "",
    fullAddress: "",
    latitude: null,
    longitude: null,
  });
  const [campLocNonce, setCampLocNonce] = useState(0);
  const [campDescription, setCampDescription] = useState("");
  const [campBannerImageUrl, setCampBannerImageUrl] = useState("");
  const [campAssignableStaff, setCampAssignableStaff] = useState<{ id: string; fullName: string; email: string }[]>([]);
  const [campAssignedUserIds, setCampAssignedUserIds] = useState<string[]>([]);
  /** Create-camp form starts collapsed; opens via "Add camp". */
  const [campCreateFormOpen, setCampCreateFormOpen] = useState(false);

  const [campEditOpen, setCampEditOpen] = useState(false);
  const [campEditId, setCampEditId] = useState("");
  const [campEditTitle, setCampEditTitle] = useState("");
  const [campEditStartAt, setCampEditStartAt] = useState("");
  const [campEditEndAt, setCampEditEndAt] = useState("");
  const [campEditLoc, setCampEditLoc] = useState<WalkinGeo>({
    state: "",
    district: "",
    city: "",
    pincode: "",
    village: "",
    fullAddress: "",
    latitude: null,
    longitude: null,
  });
  const [campEditLocNonce, setCampEditLocNonce] = useState(0);
  const [campEditDescription, setCampEditDescription] = useState("");
  const [campEditBannerImageUrl, setCampEditBannerImageUrl] = useState("");
  const [campEditAssignedUserIds, setCampEditAssignedUserIds] = useState<string[]>([]);
  const [campEditSaving, setCampEditSaving] = useState(false);

  const [reportLoading, setReportLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [reportBankId, setReportBankId] = useState("");
  const [reportError, setReportError] = useState(false);
  const reportFetch = useRef(0);

  const [accessibleBanks, setAccessibleBanks] = useState<any[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [branchesError, setBranchesError] = useState(false);
  const [selectedBankId, setSelectedBankId] = useState("");
  const [orgs, setOrgs] = useState<any[]>([]);
  const [newOrgName, setNewOrgName] = useState("");
  const [settingsOrgId, setSettingsOrgId] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState("STAFF");
  const [staffList, setStaffList] = useState<any[]>([]);
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [organizationsError, setOrganizationsError] = useState(false);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffError, setStaffError] = useState(false);
  const staffFetch = useRef(0);
  const [settingsSlug, setSettingsSlug] = useState("");
  const [settingsSlugSaving, setSettingsSlugSaving] = useState(false);
  const [settingsReceiptLang, setSettingsReceiptLang] = useState<ReceiptLang>("gu");
  const [settingsReceiptPrintLayout, setSettingsReceiptPrintLayout] = useState<ReceiptPrintLayout>("PER_UNIT");
  const [settingsReceiptLangSaving, setSettingsReceiptLangSaving] = useState(false);

  const [donorDetailOpen, setDonorDetailOpen] = useState(false);
  const [donorDetailLoading, setDonorDetailLoading] = useState(false);
  const [donorDetailError, setDonorDetailError] = useState<string | null>(null);
  const [donorDetail, setDonorDetail] = useState<any>(null);

  const [walkinOpen, setWalkinOpen] = useState(false);
  const [walkinSubmitting, setWalkinSubmitting] = useState(false);
  const [walkinBloodGroup, setWalkinBloodGroup] = useState("O+");
  const [walkinFullName, setWalkinFullName] = useState("");
  const [walkinMobile, setWalkinMobile] = useState("");
  const [walkinGender, setWalkinGender] = useState("");
  const [walkinBirthDate, setWalkinBirthDate] = useState("");
  const [walkinWeight, setWalkinWeight] = useState("");
  const [walkinLoc, setWalkinLoc] = useState<WalkinGeo>(() =>
    walkinGeoSeedFromBank({ state: "", district: "", city: "", pincode: "", latitude: null, longitude: null })
  );
  const [walkinLocNonce, setWalkinLocNonce] = useState(0);
  const [walkinEmail, setWalkinEmail] = useState("");

  const [issueDialogOpen, setIssueDialogOpen] = useState(false);
  const [issueMode, setIssueMode] = useState<"request" | "manual">("request");
  const [issueRequestId, setIssueRequestId] = useState("");
  const [issuePatientName, setIssuePatientName] = useState("");
  const [issueDoctorName, setIssueDoctorName] = useState("");
  const [issueHospitalName, setIssueHospitalName] = useState("");
  const [issueCollectorName, setIssueCollectorName] = useState("");
  const [issueCollectorMobile, setIssueCollectorMobile] = useState("");
  const [issueTestingCharges, setIssueTestingCharges] = useState("");
  const [issueSelectedUnitIds, setIssueSelectedUnitIds] = useState<string[]>([]);
  const [issueSaving, setIssueSaving] = useState(false);
  const [issuePrintOpen, setIssuePrintOpen] = useState(false);
  const [issueReceiptData, setIssueReceiptData] = useState<any>(null);
  const [issueReceiptLang, setIssueReceiptLang] = useState<ReceiptLang>("gu");
  const [issueReceiptPrintLayout, setIssueReceiptPrintLayout] = useState<ReceiptPrintLayout>("PER_UNIT");

  useEffect(() => {
    const id = Cookies.get("userID") || "";
    setUserId(id);
    if (!hasClientAuthSession()) {
      router.replace("/login?session=needed&next=/bloodbank-panel");
    }
  }, [router]);

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;
      const headers = bearerAuthHeaders();
      if (!headers) return;
      setLoading(true);
      try {
        const res = await axios.get(`/api/user/register?id=${userId}`, { headers });
        if (res.data?.userData) setUserData(res.data.userData);
      } catch {
        /* profile optional here — inventory uses active branch from /accessible */
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userId]);

  const fetchAccessible = async () => {
    const headers = bearerAuthHeaders();
    if (!headers) return;
    setBranchesLoading(true);
    setBranchesError(false);
    try {
      const res = await axios.get("/api/bloodbank/accessible", { headers });
      setAccessibleBanks(res.data?.data || []);
    } catch {
      setBranchesError(true);
    } finally {
      setBranchesLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchAccessible();
  }, [userId]);

  useEffect(() => {
    if (accessibleBanks.length === 0) return;
    setSelectedBankId((prev) =>
      prev && accessibleBanks.some((b: any) => b.id === prev) ? prev : accessibleBanks[0].id
    );
  }, [accessibleBanks]);

  const activeBank = useMemo(() => {
    if (accessibleBanks.length === 0) return null;
    return accessibleBanks.find((b) => b.id === selectedBankId) ?? accessibleBanks[0] ?? null;
  }, [accessibleBanks, selectedBankId]);
  const activeBankKey = useRef(activeBank?.id);
  activeBankKey.current = activeBank?.id;

  const navItems = useMemo<
    { id: PanelTab; label: string; icon: typeof LayoutDashboard; disabled?: boolean }[]
  >(
    () => [
      { id: "dashboard", label: tr("Dashboard"), icon: LayoutDashboard },
      { id: "inventory", label: tr("Inventory"), icon: Droplets, disabled: !activeBank },
      { id: "requests", label: tr("Requests"), icon: ClipboardList },
      { id: "donors", label: tr("Donors"), icon: Users },
      { id: "units", label: tr("Blood Units"), icon: TestTubeIcon, disabled: !activeBank },
      { id: "camps", label: tr("Camps"), icon: CalendarHeart, disabled: !activeBank },
      { id: "reports", label: tr("Reports"), icon: BarChart3, disabled: !activeBank },
      { id: "expenses", label: tr("Expenses"), icon: Wallet, disabled: !activeBank },
      { id: "settings", label: tr("Settings"), icon: Settings },
    ],
    [activeBank, tr]
  );

  const activeNavLabel = useMemo(
    () => navItems.find((item) => item.id === tab)?.label ?? tr("Blood Bank Panel"),
    [navItems, tab, tr]
  );

  const selectPanelTab = (id: PanelTab) => {
    const item = navItems.find((n) => n.id === id);
    if (item?.disabled) return;
    setTab(id);
    setMobileNavOpen(false);
  };

  const openUnitQueue = useCallback((filters: { group?: string; status?: string; expiry?: UnitExpiryFilter; campId?: string; pendingTest?: boolean; barcode?: string; issueable?: boolean } = {}) => {
    setUnitListBloodGroup(filters.group ?? "");
    setUnitListStatus(filters.status ?? "");
    setUnitListExpiryFilter(filters.expiry ?? "all");
    setUnitListCampId(filters.campId ?? "");
    setUnitListBarcode(filters.barcode ?? "");
    setUnitListPendingTest(filters.pendingTest ?? false);
    setUnitListIssueable(filters.issueable ?? false);
    setUnitListSearch("");
    setUnitFiltersExpanded(Object.keys(filters).length > 0);
    setTab("units");
  }, []);

  const openUnitLookup = useCallback((value: string) => {
    const barcode = value.replace(/^unit:/i, "").trim();
    if (barcode) openUnitQueue({ barcode });
  }, [openUnitQueue]);

  const openRequestQueue = (view: RequestView) => {
    setRequestView(view);
    if (view === "open") setOpenRequestsRadiusKm("");
    selectPanelTab("requests");
  };

  const inventoryUserData = useMemo(() => {
    if (!activeBank) return null;
    return { ...(userData || {}), bloodBanks: [activeBank] };
  }, [userData, activeBank]);

  const campsForUnitPicker = useMemo(() => {
    return [...(camps || [])]
      .filter((c: any) => c.status !== "CANCELLED")
      .sort((a: any, b: any) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime())
      .slice(0, 40);
  }, [camps]);

  const displayedUnits = useMemo(() => {
    const q = unitListSearch.trim().toLowerCase();
    return units
      .filter((u: any) => {
        if (!q) return true;
        const hay = [
          u.barcode,
          u.donorName,
          u.bloodGroup,
          u.status,
          u.issuedTo,
          u.camp?.title,
          u.bloodIssueReceipt?.receiptNumber,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
  }, [
    units,
    unitListSearch,
  ]);

  useEffect(() => {
    if (!highlightUnitId) return;
    const el = document.getElementById(`unit-card-${highlightUnitId}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    const t = window.setTimeout(() => setHighlightUnitId(null), 4500);
    return () => window.clearTimeout(t);
  }, [highlightUnitId, units]);

  useEffect(() => {
    const t = setTimeout(() => setLinkDonorQueryDebounced(linkDonorQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [linkDonorQuery]);

  useEffect(() => {
    const q = linkDonorQueryDebounced;
    if (!linkDonorUnit || !activeBank?.id || q.length < 2) {
      setLinkDonorSuggestions([]);
      return;
    }
    const headers = bearerAuthHeaders();
    if (!headers) return;
    let cancelled = false;
    setLinkDonorSearchLoading(true);
    const params = new URLSearchParams({ q, pool: unitDonorPool });
    if (unitDonorSearchKm) params.set("radiusKm", unitDonorSearchKm);
    axios
      .get(`/api/bloodbank/${activeBank.id}/donors/search?${params}`, { headers })
      .then((res) => {
        if (!cancelled) setLinkDonorSuggestions(res.data?.data || []);
      })
      .catch(() => {
        if (!cancelled) setLinkDonorSuggestions([]);
      })
      .finally(() => {
        if (!cancelled) setLinkDonorSearchLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [linkDonorQueryDebounced, linkDonorUnit, activeBank?.id, unitDonorPool, unitDonorSearchKm]);

  const fetchRequests = async (bankId: string) => {
    if (activeBankKey.current !== bankId) return;
    const headers = bearerAuthHeaders();
    const fetchId = ++requestFetch.current;
    setRequestsLoading(true);
    setRequestsError(false);
    try {
      const openParams = new URLSearchParams({ scope: "open" });
      if (openRequestsRadiusKm) openParams.set("radiusKm", openRequestsRadiusKm);

      const [openRes, claimedRes] = await Promise.all([
        axios.get(`/api/bloodbank/${bankId}/requests?${openParams.toString()}`, { headers }),
        axios.get(`/api/bloodbank/${bankId}/requests?scope=claimed`, {
          headers,
        }),
      ]);
      if (fetchId !== requestFetch.current || activeBankKey.current !== bankId) return;
      setOpenRequests(openRes.data?.data || []);

      const m = openRes.data?.meta;
      const radiusSortUsed = m?.radiusKm != null && m?.mode === "radius";
      setOpenRequestsListUsedKmSort(Boolean(radiusSortUsed));
      if (m?.radiusKmIgnored) {
        setOpenRequestsGeoHint(tr("Km filter skipped: save latitude/longitude on this branch in blood bank edit to enable distance sorting."));
      } else if (radiusSortUsed) {
        const extra =
          typeof m.appendedWithoutCoordinates === "number" ? m.appendedWithoutCoordinates : 0;
        const gpsNote =
          m.noneWithinRadiusShowingNearest === true
            ? tr("No open requests within {0} km. Showing the nearest requests in your district.", [m.radiusKm])
            : tr("Showing requests within {0} km, nearest first.", [m.radiusKm]);
        setOpenRequestsGeoHint(
          `${gpsNote}${
            extra > 0 ? ` ${tr("{0} requests without a map location appear last.", [extra])}` : ""
          }`.trim()
        );
      } else {
        setOpenRequestsGeoHint(null);
      }

      setClaimedRequests(claimedRes.data?.data || []);
    } catch {
      if (fetchId === requestFetch.current) {
        setOpenRequests([]);
        setClaimedRequests([]);
        setRequestsError(true);
      }
    } finally {
      if (fetchId === requestFetch.current) setRequestsLoading(false);
    }
  };

  const updateRequest = async (requestId: string, action: "CLAIM" | "FULFILL" | "CANCEL") => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    setUpdatingRequestId(requestId);
    try {
      await axios.patch(`/api/bloodrequest/${requestId}/bank`, { action, bloodBankId: activeBank.id }, { headers });
      if (action === "CLAIM" && activeBankKey.current === activeBank.id) setRequestView("claimed");
      await fetchRequests(activeBank.id);
    } catch (error) {
      toast({ variant: "destructive", title: tr("Could not update request"), description: axios.isAxiosError(error) && typeof error.response?.data?.message === "string" ? tr(error.response.data.message) : undefined });
    } finally {
      setUpdatingRequestId("");
    }
  };

  useEffect(() => {
    if ((tab === "requests" || tab === "units" || issueDialogOpen) && activeBank?.id) {
      fetchRequests(activeBank.id);
    }
  }, [tab, activeBank?.id, openRequestsRadiusKm, issueDialogOpen, tr]);

  const issueableRequests = useMemo(() => {
    const claimed = (claimedRequests || []).filter((r: any) => r.stage === "CLAIMED");
    const open = (openRequests || []).filter((r: any) => r.stage === "OPEN");
    return [...claimed, ...open];
  }, [claimedRequests, openRequests]);

  const availableUnitsForIssue = useMemo(() => {
    const candidates = issueSeedUnit && !issueUnits.some((unit) => unit.id === issueSeedUnit.id)
      ? [issueSeedUnit, ...issueUnits]
      : issueUnits;
    return candidates.filter((unit) => !bloodUnitReleaseError(unit));
  }, [issueUnits, issueSeedUnit]);

  useEffect(() => {
    if (!issueDialogOpen || !activeBank?.id) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ issueable: "true" });
    setIssueUnits([]);
    setIssueUnitsError(false);
    setIssueUnitsLoading(true);
    axios.get(`/api/bloodbank/${activeBank.id}/units?${params}`, { headers: bearerAuthHeaders(), signal: controller.signal })
      .then((res) => { if (!controller.signal.aborted) setIssueUnits(res.data?.data || []); })
      .catch(() => { if (!controller.signal.aborted) setIssueUnitsError(true); })
      .finally(() => { if (!controller.signal.aborted) setIssueUnitsLoading(false); });
    return () => controller.abort();
  }, [activeBank?.id, issueDialogOpen, issueUnitsAttempt]);

  const retryIssueUnits = () => setIssueUnitsAttempt((attempt) => attempt + 1);

  const issueSelectedRequest = useMemo(() => {
    if (!issueRequestId) return null;
    return issueableRequests.find((r: any) => r.id === issueRequestId) ?? null;
  }, [issueRequestId, issueableRequests]);

  const issueExpectedUnits = useMemo(() => {
    if (!issueSelectedRequest) return null;
    return issueSelectedRequest.unitProgress?.remainingUnits ?? parseUnitsFromBloodQuantity(issueSelectedRequest.bloodQuantity);
  }, [issueSelectedRequest]);

  const issueUnitCountMismatch =
    issueMode === "request" &&
    issueExpectedUnits != null &&
    issueSelectedUnitIds.length > 0 &&
    issueSelectedUnitIds.length > issueExpectedUnits;

  useEffect(() => {
    if (issueMode !== "request" || !issueRequestId) return;
    const r = issueableRequests.find((x: any) => x.id === issueRequestId);
    if (!r) return;
    setIssuePatientName(r.patientName || "");
    setIssueDoctorName(r.DoctorName || "");
    setIssueHospitalName([r.hospitalAddress, r.city, r.district].filter(Boolean).join(", "));
  }, [issueRequestId, issueMode, issueableRequests]);

  const fetchDonors = async (bankId: string) => {
    if (activeBankKey.current !== bankId) return;
    const fetchId = ++donorFetch.current;
    const headers = bearerAuthHeaders();
    setDonorsLoading(true);
    setDonorsError(false);
    try {
      const params = new URLSearchParams();
      if (donorBloodGroup) params.set("bloodGroup", donorBloodGroup);
      if (onlyReadyToContactDonors) params.set("contactReady", "true");
      if (donorRadiusKm) params.set("radiusKm", donorRadiusKm);

      const res = await axios.get(`/api/bloodbank/${bankId}/donors?${params.toString()}`, { headers });
      if (fetchId !== donorFetch.current || activeBankKey.current !== bankId) return;
      const rows = res.data?.data || [];
      setDonors(rows);

      const m = res.data?.meta;
      if (typeof m?.restDays === "number") setDonorRestDays(m.restDays);
      if (m?.radiusKmIgnored) {
        setDonorGeoHint(
          tr("Km radius ignored: save latitude/longitude for this blood bank branch, then GPS distance will work.")
        );
      } else if (m?.radiusKm != null && m?.mode === "radius") {
        const scanned =
          typeof m.scannedInDistrict === "number" ? m.scannedInDistrict : 0;
        const inR = typeof m.inRadiusCount === "number" ? m.inRadiusCount : rows.length;
        const gps = typeof m.donorsWithCoordinates === "number" ? m.donorsWithCoordinates : 0;
        const missingGps =
          typeof m.missingCoordinatesCount === "number" ? m.missingCoordinatesCount : 0;

        if (rows.length === 0 && scanned > 0 && gps === 0 && missingGps > 0) {
          setDonorGeoHint(
            tr("{0} donor record(s) in this district matched your filters but none store map coordinates — the km radius list is empty. Use “District (no km filter)” to see them anyway, or start saving lat/lng on donor registration.", [scanned])
          );
        } else if (rows.length === 0 && scanned > 0 && gps > 0) {
          setDonorGeoHint(
            tr("No donors inside ~{0} km. {1} donor(s) in district have GPS but are farther away—try a larger radius or “District (no km filter).”", [m.radiusKm, gps])
          );
        } else {
          setDonorGeoHint(
            tr("Nearest first within ~{0} km (district scope). Rows without latitude/longitude are hidden in this mode; {1} donors in results had coords.", [m.radiusKm, gps])
          );
        }
      } else {
        setDonorGeoHint(null);
      }
    } catch {
      if (fetchId === donorFetch.current && activeBankKey.current === bankId) {
        setDonors([]);
        setDonorGeoHint(null);
        setDonorsError(true);
      }
    } finally {
      if (fetchId === donorFetch.current) setDonorsLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "donors" && activeBank?.id) {
      fetchDonors(activeBank.id);
    }
  }, [tab, activeBank?.id, donorBloodGroup, onlyReadyToContactDonors, donorRadiusKm, tr]);

  const fetchUnits = async (bankId: string) => {
    if (activeBankKey.current !== bankId) return;
    const headers = bearerAuthHeaders();
    const fetchId = ++unitFetch.current;
    setUnitsLoading(true);
    setUnitsError(false);
    try {
      const params = new URLSearchParams();
      if (unitListStatus) params.set("status", unitListStatus);
      if (unitListBloodGroup) params.set("bloodGroup", unitListBloodGroup);
      if (unitListCampId) params.set("bloodBankCampId", unitListCampId);
      if (unitListExpiryFilter !== "all") params.set("expiry", unitListExpiryFilter);
      if (unitListBarcode) params.set("barcode", unitListBarcode);
      if (unitListPendingTest) params.set("pendingTest", "true");
      if (unitListIssueable) params.set("issueable", "true");
      const qs = params.toString();
      const res = await axios.get(`/api/bloodbank/${bankId}/units${qs ? `?${qs}` : ""}`, { headers });
      if (fetchId === unitFetch.current && activeBankKey.current === bankId) setUnits(res.data?.data || []);
    } catch {
      if (fetchId === unitFetch.current) {
        setUnits([]);
        setUnitsError(true);
      }
    } finally {
      if (fetchId === unitFetch.current) setUnitsLoading(false);
    }
  };

  const createUnit = async () => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    if (!unitDonorPick?.id) {
      toast({
        variant: "destructive",
        title: tr("Donor required"),
        description:
          tr("Search and select a registry donor, or tap Walk-in donor to save a profile — then Add unit."),
      });
      return;
    }
    if (unitDonorPick?.bloodGroup && unitBloodGroup !== unitDonorPick.bloodGroup) {
      toast({
        variant: "destructive",
        title: tr("Blood group mismatch"),
        description: tr("Selected donor is {0} but unit is set to {1}. Please match and try again.", [unitDonorPick.bloodGroup, unitBloodGroup]),
      });
      return;
    }
    if (unitDonorPick && (unitDonorPick.isAvailable === false || unitDonorPick.intervalEligible === false)) {
      const extra =
        unitDonorPick.intervalEligible === false && unitDonorPick.coolingOffUntil
          ? ` Cooling-off until ${unitDonorPick.coolingOffUntil}.`
          : "";
      toast({
        title: tr("Heads up: donor not ready"),
        description: tr("This donor is marked not available or not interval-eligible.{0} Unit entry will still be saved.", [extra]),
      });
    }
    try {
      const res = await axios.post(
        `/api/bloodbank/${activeBank.id}/units`,
        {
          bloodGroup: unitBloodGroup,
          barcode: unitBarcode || null,
          expiryDate: unitExpiry ? new Date(unitExpiry).toISOString() : null,
          qrPayload: unitBarcode ? `unit:${unitBarcode}` : null,
          donorId: unitDonorPick?.id ?? null,
          donorName: unitDonorPick?.fullName ?? null,
        },
        { headers }
      );
      if (res.data?.meta?.donorSynced) {
        toast({
          title: tr("Donor record updated"),
          description:
            tr("Last donation date set to today; donor marked not available — use Donors tab filters or availability API when they can donate again."),
        });
      }
      setUnitBarcode("");
      setUnitExpiry("");
      setUnitDonorPick(null);
      setUnitDonorQuery("");
      setUnitDonorSuggestions([]);
      const newId = res.data?.data?.id as string | undefined;
      if (newId) setHighlightUnitId(newId);
      toast({
        title: tr("Unit added"),
        description: newId ? tr("Saved — scroll to the highlighted card below.") : tr("Blood unit saved successfully."),
      });
      await fetchUnits(activeBank.id);
      await fetchCamps(activeBank.id);
      if (tab === "donors" && activeBank.id) await fetchDonors(activeBank.id);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Check inputs and try again.";
      toast({ variant: "destructive", title: tr("Could not add unit"), description: tr(String(msg)) });
    }
  };

  const openLinkDonorDialog = (unit: any) => {
    setLinkDonorUnit(unit);
    setLinkDonorPick(null);
    setLinkDonorQuery("");
    setLinkDonorSuggestions([]);
  };

  const closeLinkDonorDialog = () => {
    setLinkDonorUnit(null);
    setLinkDonorPick(null);
    setLinkDonorQuery("");
    setLinkDonorSuggestions([]);
  };

  const saveLinkDonorToUnit = async () => {
    if (!linkDonorUnit?.id || !linkDonorPick?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    setLinkDonorSaving(true);
    try {
      await axios.patch(
        `/api/bloodunit/${linkDonorUnit.id}`,
        {
          linkDonorOnly: true,
          donorId: linkDonorPick.id,
          donorName: linkDonorPick.fullName,
        },
        { headers }
      );
      toast({
        title: tr("Donor linked"),
        description: tr("{0} is now on this unit.", [linkDonorPick.fullName]),
      });
      closeLinkDonorDialog();
      if (activeBank?.id) await fetchUnits(activeBank.id);
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: tr("Could not link donor"),
        description: err?.response?.data?.message || err?.message || tr("Try again."),
      });
    } finally {
      setLinkDonorSaving(false);
    }
  };

  const openCampDriveWorkspace = (c: any) => {
    if (c?.status === "CANCELLED") {
      toast({
        variant: "destructive",
        title: tr("Cancelled camp"),
        description: tr("You cannot bag units into a cancelled drive."),
      });
      return;
    }
    setCampDriveCamp(c);
    setCampDriveOpen(true);
    setCampDeskBloodGroup("O+");
    setCampDeskBarcode("");
    setCampDeskExpiry("");
    setCampDeskDonorPick(null);
    setCampDeskDonorQuery("");
    setCampDeskDonorDebounced("");
    setCampDeskDonorSuggestions([]);
    setCampDeskPool("all");
    setCampDeskKm("");
  };

  const reloadCampDriveUnits = async () => {
    if (!activeBank?.id || !campDriveCamp?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    const res = await axios.get(`/api/bloodbank/${activeBank.id}/camps/${campDriveCamp.id}/units`, { headers });
    setCampDriveUnits(res.data?.data || []);
    await fetchCamps(activeBank.id);
  };

  const addCampDeskUnit = async () => {
    if (!activeBank?.id || !campDriveCamp?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    if (campDriveCamp.status === "CANCELLED") return;

    if (!campDeskDonorPick?.id) {
      toast({
        variant: "destructive",
        title: tr("Donor required"),
        description: tr("Link a registry donor or save a walk-in profile before adding a collected bag."),
      });
      return;
    }

    if (campDeskDonorPick?.bloodGroup && campDeskBloodGroup !== campDeskDonorPick.bloodGroup) {
      toast({
        variant: "destructive",
        title: tr("Blood group mismatch"),
        description: tr("Selected donor is {0} but unit is set to {1}.", [campDeskDonorPick.bloodGroup, campDeskBloodGroup]),
      });
      return;
    }
    if (
      campDeskDonorPick &&
      (campDeskDonorPick.isAvailable === false || campDeskDonorPick.intervalEligible === false)
    ) {
      toast({
        title: tr("Donor readiness"),
        description: tr("Saving unit anyway — donor may still be cooling off or unavailable on file."),
      });
    }
    try {
      await axios.post(
        `/api/bloodbank/${activeBank.id}/units`,
        {
          bloodGroup: campDeskBloodGroup,
          barcode: campDeskBarcode || null,
          expiryDate: campDeskExpiry ? new Date(campDeskExpiry).toISOString() : null,
          qrPayload: campDeskBarcode ? `unit:${campDeskBarcode}` : null,
          donorId: campDeskDonorPick?.id ?? null,
          donorName: campDeskDonorPick?.fullName ?? null,
          bloodBankCampId: campDriveCamp.id,
        },
        { headers }
      );
      toast({
        title: tr("Unit recorded at drive"),
        description: tr("Starts as Collected — not in branch stock yet. Advance to Testing, then Available when lab clears."),
      });
      setCampDeskBarcode("");
      setCampDeskExpiry("");
      setCampDeskDonorPick(null);
      setCampDeskDonorQuery("");
      setCampDeskDonorSuggestions([]);
      await reloadCampDriveUnits();
      if (tab === "units" && activeBank.id) await fetchUnits(activeBank.id);
      if (tab === "donors" && activeBank.id) await fetchDonors(activeBank.id);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Try again.";
      toast({ variant: "destructive", title: tr("Could not add drive unit"), description: tr(String(msg)) });
    }
  };

  const bumpDriveUnitStatus = async (unitId: string, next: string, details?: Record<string, unknown>) => {
    try {
      await axios.patch(`/api/bloodunit/${unitId}`, { status: next, ...details }, { headers: bearerAuthHeaders() });
      await reloadCampDriveUnits();
      if (activeBank?.id && tab === "units") await fetchUnits(activeBank.id);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Update failed.";
      toast({ variant: "destructive", title: tr("Status change blocked"), description: tr(String(msg)) });
    }
  };

  const unitStatusActionLabel = (next: string) => {
    switch (next) {
      case "TESTING":
        return tr("Move to testing");
      case "AVAILABLE":
        return tr("Mark available");
      case "ISSUED":
        return tr("Issue");
      case "DISCARDED":
        return tr("Discard");
      default:
        return next;
    }
  };

  const updateUnitStatus = async (unitId: string, status: string, extra?: Record<string, unknown>) => {
    try {
      await axios.patch(
        `/api/bloodunit/${unitId}`,
        { status, ...extra },
        { headers: bearerAuthHeaders() }
      );
      if (activeBank?.id) await fetchUnits(activeBank.id);
      if (activeBank?.id && (extra?.bloodRequestId || status === "ISSUED")) {
        await fetchRequests(activeBank.id);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Status update failed.";
      toast({ variant: "destructive", title: tr("Cannot change status"), description: tr(String(msg)) });
    }
  };

  const toggleIssueUnit = (unitId: string) => {
    setIssueSelectedUnitIds((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  const openIssueDialog = (unit?: any, requestId?: string) => {
    setIssueUnits([]);
    setIssueSeedUnit(unit ?? null);
    setIssueUnitsLoading(true);
    setIssueUnitsError(false);
    setIssueRequestId(requestId ?? "");
    setIssuePatientName("");
    setIssueDoctorName("");
    setIssueHospitalName("");
    setIssueCollectorName("");
    setIssueCollectorMobile("");
    setIssueTestingCharges("");
    setIssueSelectedUnitIds(unit?.id ? [unit.id] : []);
    setIssueMode(requestId ? "request" : "manual");
    setIssueDialogOpen(true);
    if (activeBank?.id) fetchRequests(activeBank.id);
  };

  const openIssueForRequest = (requestId: string) => openIssueDialog(undefined, requestId);

  const closeIssueDialog = () => {
    setIssueDialogOpen(false);
    setIssueSaving(false);
  };

  const openReceiptPrint = async (receiptId: string) => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({ variant: "destructive", title: tr("Sign in required"), description: tr("Please log in again.") });
      return;
    }
    try {
      const res = await axios.get(`/api/bloodbank/${activeBank.id}/issue-receipt/${receiptId}`, { headers });
      if (res.data?.data) {
        setIssueReceiptData(res.data.data);
        setIssuePrintOpen(true);
      }
    } catch {
      toast({ variant: "destructive", title: tr("Could not load receipt"), description: tr("Try again.") });
    }
  };

  const confirmIssueUnit = async () => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({ variant: "destructive", title: tr("Sign in required"), description: tr("Please log in again.") });
      return;
    }
    if (issueSelectedUnitIds.length === 0) {
      toast({
        variant: "destructive",
        title: tr("Select units"),
        description: tr("Choose at least one AVAILABLE unit to issue."),
      });
      return;
    }
    if (issueMode === "request" && !issueSelectedRequest) {
      toast({
        variant: "destructive",
        title: tr("Select a request"),
        description: tr("Pick a blood request or switch to manual entry."),
      });
      return;
    }
    if (issueMode === "manual" && !issuePatientName.trim()) {
      toast({
        variant: "destructive",
        title: tr("Patient name required"),
        description: tr("Enter the patient name receiving blood."),
      });
      return;
    }

    const selectedReq = issueSelectedRequest;
    const selectedUnits = availableUnitsForIssue.filter((u: any) => issueSelectedUnitIds.includes(u.id));
    if (selectedUnits.length !== issueSelectedUnitIds.length) {
      toast({ variant: "destructive", title: tr("Check the selected bags"), description: tr("One or more bags are no longer listed as ready to issue.") });
      return;
    }
    if (issueUnitCountMismatch) {
      toast({ variant: "destructive", title: tr("Too many bags selected"), description: tr("This request has {0} unit(s) remaining.", [issueExpectedUnits]) });
      return;
    }
    if (issueMode === "request" && selectedReq && selectedUnits.some((unit) => unit.bloodGroup !== selectedReq.bloodGroup)) {
      toast({
        variant: "destructive",
        title: tr("Blood group mismatch"),
        description: tr("Select bags that match the blood group on this request."),
      });
      return;
    }

    setIssueSaving(true);
    try {
      const res = await axios.post(
        `/api/bloodbank/${activeBank.id}/issue-receipt`,
        {
          unitIds: issueSelectedUnitIds,
          bloodRequestId: issueMode === "request" ? issueRequestId : null,
          patientName: issueMode === "manual" ? issuePatientName.trim() : undefined,
          doctorName: issueMode === "manual" ? issueDoctorName.trim() || null : undefined,
          hospitalName: issueMode === "manual" ? issueHospitalName.trim() || null : undefined,
          collectorName: issueCollectorName.trim() || null,
          collectorMobile: issueCollectorMobile.trim() || null,
          testingCharges: issueTestingCharges.trim() || null,
        },
        { headers }
      );
      const receipt = res.data?.data;
      toast({
        title: tr("Blood issued"),
        description: issueMode === "request" && issueExpectedUnits != null && selectedUnits.length < issueExpectedUnits
          ? tr("{0} unit(s) remain on the request.", [issueExpectedUnits - selectedUnits.length])
          : tr("Receipt {0} · {1} unit(s).", [receipt?.receiptNumber || "", receipt?.unitCount || selectedUnits.length]),
      });
      closeIssueDialog();
      await fetchUnits(activeBank.id);
      await fetchRequests(activeBank.id);
      if (tab === "dashboard") void fetchReport(activeBank.id);
      if (receipt) {
        setIssueReceiptData(receipt);
        setIssuePrintOpen(true);
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: tr("Issue failed"),
        description: err?.response?.data?.message || tr("Could not create receipt."),
      });
    } finally {
      setIssueSaving(false);
    }
  };

  const handleUnitStatusClick = (unit: any, nextStatus: string) => {
    if (nextStatus === "ISSUED") {
      const error = bloodUnitReleaseError(unit);
      if (error) {
        toast({ variant: "destructive", title: tr("Cannot issue unit"), description: tr(BLOOD_UNIT_RELEASE_ERRORS[error]) });
        return;
      }
      openIssueDialog(unit);
      return;
    }
    updateUnitStatus(unit.id, nextStatus);
  };

  const closeDonorDetail = () => {
    setDonorDetailOpen(false);
    setDonorDetailLoading(false);
    setDonorDetailError(null);
    setDonorDetail(null);
  };

  const resetWalkinForm = () => {
    setWalkinBloodGroup(unitBloodGroup);
    setWalkinFullName("");
    setWalkinMobile("");
    setWalkinGender("");
    setWalkinBirthDate("");
    setWalkinWeight("");
    setWalkinEmail("");
    if (activeBank) setWalkinLoc(walkinGeoSeedFromBank(activeBank));
  };

  const openWalkinDialog = () => {
    if (!activeBank?.id) return;
    resetWalkinForm();
    if (campDriveOpen) setWalkinBloodGroup(campDeskBloodGroup);
    setWalkinLocNonce((n) => n + 1);
    setWalkinOpen(true);
  };

  const submitWalkInDonor = async () => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({
        variant: "destructive",
        title: tr("Sign in required"),
        description: tr("Your session token is missing. Please log in again."),
      });
      return;
    }
    if (!walkinLoc.state.trim() || !walkinLoc.district.trim()) {
      toast({
        variant: "destructive",
        title: tr("Donor location missing"),
        description: tr("Search and select address, or tap “Use branch defaults”. State must stay the same as this branch."),
      });
      return;
    }
    const wFull = walkinFullName.trim();
    const wMob = walkinMobile.trim();
    const wGen = walkinGender.trim();
    const wBd = walkinBirthDate.trim();
    const wWt = walkinWeight.trim();
    const walkinMissing: string[] = [];
    if (!wFull) walkinMissing.push("full name");
    if (!wMob) walkinMissing.push("mobile number");
    if (!wGen) walkinMissing.push("gender");
    if (!wBd) walkinMissing.push("birth date");
    if (!wWt) walkinMissing.push("weight");
    if (walkinMissing.length > 0) {
      toast({
        variant: "destructive",
        title: tr("Complete the form"),
        description:
          walkinMissing.length === 1
            ? tr("Enter {0}.", [walkinMissing[0]])
            : tr("Still needed: {0}.", [walkinMissing.join(", ")]),
      });
      return;
    }
    setWalkinSubmitting(true);
    const submittedEmailForToast = walkinEmail.trim();
    try {
      const res = await axios.post(
        `/api/bloodbank/${activeBank.id}/donors/walkin`,
        {
          fullName: wFull,
          mobileNo: wMob,
          bloodGroup: walkinBloodGroup,
          gender: wGen,
          birthDate: wBd,
          weight: wWt,
          state: walkinLoc.state.trim(),
          district: walkinLoc.district.trim(),
          city: walkinLoc.city.trim(),
          pincode: walkinLoc.pincode.trim(),
          village: walkinLoc.village.trim(),
          fullAddress: walkinLoc.fullAddress.trim() || undefined,
          latitude: walkinLoc.latitude ?? undefined,
          longitude: walkinLoc.longitude ?? undefined,
          email: submittedEmailForToast || undefined,
        },
        { headers }
      );
      const row = res.data?.data;
      if (row?.id && row.fullName) {
        const pick = {
          id: row.id,
          fullName: row.fullName,
          bloodGroup: row.bloodGroup,
          isAvailable: row.isAvailable,
          intervalEligible: row.intervalEligible,
          coolingOffUntil: row.coolingOffUntil ?? null,
        };
        if (campDriveOpen) {
          setCampDeskDonorPick(pick);
          if (row.bloodGroup) setCampDeskBloodGroup(row.bloodGroup);
        } else {
          setUnitDonorPick(pick);
          if (row.bloodGroup) setUnitBloodGroup(row.bloodGroup);
        }
      }
      setWalkinOpen(false);
      resetWalkinForm();

      const meta = res.data?.meta as {
        duplicateMobileResolved?: boolean;
        matchedFullName?: string;
        accountCreated?: boolean;
        accountLinked?: boolean;
        accountRelinked?: boolean;
        accountLinkSkipped?: boolean;
        accountLinkSkippedReason?: string;
        welcomeEmailSent?: boolean;
        noAppAccount?: boolean;
      } | undefined;

      let title = "Walk-in donor saved";
      let description = campDriveOpen
        ? "Linked for this drive. Tap “Add collected bag” to save the unit; donor donation date updates when the bag is saved."
        : "Linked for this unit. Tap Add unit to record the bag (last donation date updates when the unit is added).";
      let variant: "default" | "destructive" | undefined;

      if (meta?.accountLinkSkipped) {
        title = "Could not link this email";
        description =
          (typeof meta.accountLinkSkippedReason === "string" && meta.accountLinkSkippedReason) ||
          "This donor is already tied to a different login.";
        variant = "destructive";
      } else if (meta?.duplicateMobileResolved) {
        const who = typeof meta.matchedFullName === "string" ? meta.matchedFullName.trim() : "";
        title = "Mobile already on file";
        description = campDriveOpen
          ? who
            ? `"${who}" already has this mobile in this district — linked for this drive. Tap “Add collected bag”.`
            : "This mobile is already registered in this district — linked for this drive. Tap “Add collected bag”."
          : who
            ? `"${who}" already has this mobile in this district — linked for this unit. Tap Add unit.`
            : "This mobile is already registered in this district — linked for this unit. Tap Add unit.";
        if (meta?.accountRelinked && meta?.accountLinked) {
          title = meta.welcomeEmailSent ? "Mobile on file · login re-linked" : "Mobile on file · re-linked";
          description = `${description} Donor login updated to ${submittedEmailForToast || "that email"} (replaced a previous link).`;
          if (!meta.welcomeEmailSent) variant = "destructive";
        } else if (meta?.accountLinked) {
          title = meta.welcomeEmailSent ? "Mobile on file · login linked" : "Mobile on file · link saved";
          description = `${description} Existing BloodJunction account (${submittedEmailForToast || "email"}) is now linked to this donor.`;
          if (!meta.welcomeEmailSent) variant = "destructive";
        } else if (meta?.accountCreated) {
          title = meta.welcomeEmailSent ? "Mobile on file · new login sent" : "Mobile on file · email not sent";
          description = `${description} New app account created; password emailed to ${submittedEmailForToast || "donor"}.`;
          if (!meta.welcomeEmailSent) variant = "destructive";
        }
      } else if (meta?.accountCreated && meta.accountLinked === false) {
        title = meta.welcomeEmailSent ? "Donor saved · new login sent" : "Donor saved · email not sent";
        description = meta.welcomeEmailSent
          ? `${description} A new app account was created; temporary password emailed to ${submittedEmailForToast || "them"}.`
          : `${description} A new app account exists but Gmail failed — ask the donor to use Forgot password at login.`;
        if (!meta.welcomeEmailSent) variant = "destructive";
      } else if (meta?.accountRelinked && meta?.accountLinked) {
        title = meta.welcomeEmailSent ? "Donor re-linked to login" : "Donor re-linked (email skipped)";
        description = meta.welcomeEmailSent
          ? `${description} Donor record now uses ${submittedEmailForToast || "that email"} (previous login replaced).`
          : `${description} Login updated to ${submittedEmailForToast || "that email"}; notification email failed.`;
        if (!meta.welcomeEmailSent) variant = "destructive";
      } else if (meta?.accountLinked) {
        title = meta.welcomeEmailSent ? "Donor linked to existing login" : "Donor linked (email skipped)";
        description = meta.welcomeEmailSent
          ? `${description} We notified their existing BloodJunction account by email.`
          : `${description} Could not send email — donor can still log in if they already have an account.`;
        if (!meta.welcomeEmailSent) variant = "destructive";
      } else if (meta?.noAppAccount) {
        description = `${description} No email given — donor record only (no User login).`;
      }

      toast({ title, description, ...(variant ? { variant } : {}) });
    } catch (e: any) {
      const status = e?.response?.status;
      const existingId = e?.response?.data?.data?.existingId as string | undefined;
      if (status === 409 && existingId && activeBank?.id) {
        try {
          const r = await axios.get(`/api/bloodbank/${activeBank.id}/donors/${existingId}`, { headers });
          const d = r.data?.data;
          if (d?.id) {
            const pick = {
              id: d.id,
              fullName: d.fullName,
              bloodGroup: d.bloodGroup,
              isAvailable: d.isAvailable,
              intervalEligible: d.intervalEligible,
              coolingOffUntil: d.coolingOffUntil ?? null,
            };
            if (campDriveOpen) {
              setCampDeskDonorPick(pick);
              if (d.bloodGroup) setCampDeskBloodGroup(d.bloodGroup);
            } else {
              setUnitDonorPick(pick);
              if (d.bloodGroup) setUnitBloodGroup(d.bloodGroup);
            }
            setWalkinOpen(false);
            toast({
              title: tr("Already registered"),
              description:
                e?.response?.data?.message ||
                (campDriveOpen
                  ? tr("This mobile exists — donor linked for this drive. Use “Add collected bag” to log the unit.")
                  : tr("This mobile exists — donor linked for this unit.")),
            });
            return;
          }
        } catch {
          /* fall through */
        }
      }
      const msg =
        e?.response?.data?.message || e?.message || "Could not save walk-in donor.";
      toast({ variant: "destructive", title: tr("Walk-in failed"), description: tr(String(msg)) });
    } finally {
      setWalkinSubmitting(false);
    }
  };

  const openDonorDetail = async (donorId: string) => {
    if (!donorId || !activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({
        variant: "destructive",
        title: tr("Sign in required"),
        description: tr("Your session token is missing. Please log in again."),
      });
      return;
    }
    setDonorDetailOpen(true);
    setDonorDetailLoading(true);
    setDonorDetailError(null);
    setDonorDetail(null);
    try {
      const res = await axios.get(`/api/bloodbank/${activeBank.id}/donors/${donorId}`, { headers });
      const row = res.data?.data;
      setDonorDetail(row ?? null);
      if (!row) setDonorDetailError("No donor data returned.");
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || "Failed to load donor.";
      setDonorDetailError(String(msg));
    } finally {
      setDonorDetailLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => setUnitDonorQueryDebounced(unitDonorQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [unitDonorQuery]);

  useEffect(() => {
    if (tab !== "units" || !activeBank?.id) return;
    const q = unitDonorQueryDebounced;
    if (q.length < 2) {
      setUnitDonorSuggestions([]);
      return;
    }
    const headers = bearerAuthHeaders();
    if (!headers) return;
    let cancelled = false;
    (async () => {
      setUnitDonorSearchLoading(true);
      try {
        const params = new URLSearchParams({ q, pool: unitDonorPool });
        if (unitDonorSearchKm) params.set("radiusKm", unitDonorSearchKm);
        const res = await axios.get(`/api/bloodbank/${activeBank.id}/donors/search?${params.toString()}`, { headers });
        if (!cancelled) setUnitDonorSuggestions(res.data?.data || []);
      } catch {
        if (!cancelled) setUnitDonorSuggestions([]);
      } finally {
        if (!cancelled) setUnitDonorSearchLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [unitDonorQueryDebounced, unitDonorPool, unitDonorSearchKm, tab, activeBank?.id]);

  useEffect(() => {
    const t = setTimeout(() => setCampDeskDonorDebounced(campDeskDonorQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [campDeskDonorQuery]);

  useEffect(() => {
    if (!campDriveOpen || !activeBank?.id) return;
    const q = campDeskDonorDebounced;
    if (q.length < 2) {
      setCampDeskDonorSuggestions([]);
      return;
    }
    const headers = bearerAuthHeaders();
    if (!headers) return;
    let cancelled = false;
    (async () => {
      setCampDeskDonorLoading(true);
      try {
        const params = new URLSearchParams({ q, pool: campDeskPool });
        if (campDeskKm) params.set("radiusKm", campDeskKm);
        const res = await axios.get(`/api/bloodbank/${activeBank.id}/donors/search?${params.toString()}`, {
          headers,
        });
        if (!cancelled) setCampDeskDonorSuggestions(res.data?.data || []);
      } catch {
        if (!cancelled) setCampDeskDonorSuggestions([]);
      } finally {
        if (!cancelled) setCampDeskDonorLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [campDriveOpen, campDeskDonorDebounced, campDeskPool, campDeskKm, activeBank?.id]);

  useEffect(() => {
    if (!campDriveOpen || !activeBank?.id || !campDriveCamp?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    let cancelled = false;
    (async () => {
      setCampDriveUnitsLoading(true);
      try {
        const res = await axios.get(`/api/bloodbank/${activeBank.id}/camps/${campDriveCamp.id}/units`, { headers });
        if (!cancelled) setCampDriveUnits(res.data?.data || []);
      } catch {
        if (!cancelled) setCampDriveUnits([]);
      } finally {
        if (!cancelled) setCampDriveUnitsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [campDriveOpen, campDriveCamp?.id, activeBank?.id]);

  useEffect(() => {
    if (tab === "units" && activeBank?.id) {
      fetchUnits(activeBank.id);
    }
  }, [tab, activeBank?.id, unitListStatus, unitListBloodGroup, unitListCampId, unitListExpiryFilter, unitListBarcode, unitListPendingTest, unitListIssueable]);

  const fetchCamps = async (bankId: string) => {
    if (activeBankKey.current !== bankId) return;
    const fetchId = ++campFetch.current;
    const headers = bearerAuthHeaders();
    setCampsLoading(true);
    setCampsError(false);
    try {
      const res = await axios.get(`/api/bloodbank/${bankId}/camps`, { headers });
      if (fetchId === campFetch.current && activeBankKey.current === bankId) setCamps(res.data?.data || []);
    } catch {
      if (fetchId === campFetch.current && activeBankKey.current === bankId) {
        setCamps([]);
        setCampsError(true);
      }
    } finally {
      if (fetchId === campFetch.current) setCampsLoading(false);
    }
  };

  useEffect(() => {
    if (!activeBank) return;
    setCampLoc(walkinGeoSeedFromBank(activeBank));
    setCampLocNonce((n) => n + 1);
  }, [activeBank?.id]);

  useEffect(() => {
    if (tab !== "camps") setCampCreateFormOpen(false);
  }, [tab]);

  const createCamp = async () => {
    if (!activeBank?.id || !campTitle || !campStartAt) return;
    if (!campLoc.state.trim() || !campLoc.district.trim()) {
      toast({
        title: tr("Select camp location"),
        description: tr("Search and pick a place so state and district are set."),
        variant: "destructive",
      });
      return;
    }
    const venueLine = campVenueAddressLine(campLoc) || String(activeBank.address ?? "").trim();
    if (!venueLine) {
      toast({ title: tr("Add a venue address"), description: tr("Use search or landmark line."), variant: "destructive" });
      return;
    }
    await axios.post(
      `/api/bloodbank/${activeBank.id}/camps`,
      {
        title: campTitle,
        startAt: new Date(campStartAt).toISOString(),
        ...(campEndAt ? { endAt: new Date(campEndAt).toISOString() } : {}),
        address: venueLine,
        state: campLoc.state.trim(),
        district: campLoc.district.trim(),
        city: campLoc.city.trim(),
        ...(campLoc.pincode.trim() ? { pincode: campLoc.pincode.trim() } : {}),
        ...(campLoc.latitude != null ? { latitude: campLoc.latitude } : {}),
        ...(campLoc.longitude != null ? { longitude: campLoc.longitude } : {}),
        ...(campDescription.trim() ? { description: campDescription.trim() } : {}),
        bannerVariant: "A",
        bannerImageUrl: sanitizeBannerImageUrl(campBannerImageUrl),
        ...(campAssignedUserIds.length ? { assignedStaffUserIds: campAssignedUserIds } : {}),
      },
      { headers: bearerAuthHeaders() }
    );
    setCampTitle("");
    setCampStartAt("");
    setCampEndAt("");
    setCampLoc(walkinGeoSeedFromBank(activeBank));
    setCampLocNonce((n) => n + 1);
    setCampDescription("");
    setCampBannerImageUrl("");
    setCampAssignedUserIds([]);
    setCampCreateFormOpen(false);
    await fetchCamps(activeBank.id);
    toast({ title: tr("Camp created") });
  };

  const openCampEdit = (c: any) => {
    setCampEditId(c.id);
    setCampEditTitle(String(c.title ?? ""));
    setCampEditStartAt(isoToDatetimeLocalValue(c.startAt));
    setCampEditEndAt(isoToDatetimeLocalValue(c.endAt));
    setCampEditLoc({
      state: String(c.state ?? ""),
      district: String(c.district ?? ""),
      city: String(c.city ?? ""),
      pincode: String(c.pincode ?? ""),
      village: "",
      fullAddress: String(c.address ?? ""),
      latitude: typeof c.latitude === "number" ? c.latitude : null,
      longitude: typeof c.longitude === "number" ? c.longitude : null,
    });
    setCampEditLocNonce((n) => n + 1);
    setCampEditDescription(String(c.description ?? ""));
    setCampEditBannerImageUrl(String((c as { bannerImageUrl?: string }).bannerImageUrl ?? ""));
    const assignRaw = (c as { assignedStaffUserIds?: string[] }).assignedStaffUserIds;
    const assignFromHydrated = (c as { assignedStaff?: { id?: string }[] }).assignedStaff;
    const assignIds =
      Array.isArray(assignRaw) ? [...assignRaw] : assignFromHydrated?.map((s) => String(s?.id ?? "")).filter(Boolean) ?? [];
    setCampEditAssignedUserIds(assignIds);
    setCampEditOpen(true);
  };

  const saveCampEdit = async () => {
    if (!campEditId || !campEditTitle.trim() || !campEditStartAt) {
      toast({ title: tr("Title and start time are required"), variant: "destructive" });
      return;
    }
    if (!campEditLoc.state.trim() || !campEditLoc.district.trim()) {
      toast({
        title: tr("Select camp location"),
        description: tr("Search and pick a place so state and district are set."),
        variant: "destructive",
      });
      return;
    }
    const venueLine =
      campVenueAddressLine(campEditLoc) ||
      campEditLoc.fullAddress.trim() ||
      String(activeBank?.address ?? "").trim();
    if (!venueLine) {
      toast({ title: tr("Add a venue address"), variant: "destructive" });
      return;
    }
    const headers = bearerAuthHeaders();
    setCampEditSaving(true);
    try {
      await axios.patch(
        `/api/bloodbankcamp/${campEditId}`,
        {
          title: campEditTitle.trim(),
          startAt: new Date(campEditStartAt).toISOString(),
          endAt: campEditEndAt ? new Date(campEditEndAt).toISOString() : null,
          address: venueLine,
          state: campEditLoc.state.trim(),
          district: campEditLoc.district.trim(),
          city: campEditLoc.city.trim(),
          pincode: campEditLoc.pincode.trim() || null,
          latitude: campEditLoc.latitude,
          longitude: campEditLoc.longitude,
          description: campEditDescription.trim() || null,
          bannerImageUrl: sanitizeBannerImageUrl(campEditBannerImageUrl),
          assignedStaffUserIds: campEditAssignedUserIds,
        },
        { headers }
      );
      setCampEditOpen(false);
      if (activeBank?.id) await fetchCamps(activeBank.id);
      toast({ title: tr("Camp updated") });
    } catch (e: any) {
      toast({
        title: tr("Could not update camp"),
        description: e?.response?.data?.message || tr("Try again."),
        variant: "destructive",
      });
    } finally {
      setCampEditSaving(false);
    }
  };

  const updateCampStatus = async (campId: string, status: "SCHEDULED" | "COMPLETED" | "CANCELLED") => {
    await axios.patch(`/api/bloodbankcamp/${campId}`, { status }, { headers: bearerAuthHeaders() });
    if (activeBank?.id) await fetchCamps(activeBank.id);
  };

  useEffect(() => {
    if ((tab === "camps" || tab === "units") && activeBank?.id) {
      fetchCamps(activeBank.id);
    }
  }, [tab, activeBank?.id]);

  useEffect(() => {
    if (tab !== "camps" || !activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    let cancelled = false;
    axios
      .get(`/api/bloodbank/${activeBank.id}/camp-assignees`, { headers })
      .then((r) => {
        if (!cancelled) setCampAssignableStaff(r.data?.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setCampAssignableStaff([]);
      });
    return () => {
      cancelled = true;
    };
  }, [tab, activeBank?.id]);

  const fetchReport = async (bankId: string) => {
    if (activeBankKey.current !== bankId) return;
    const headers = bearerAuthHeaders();
    const fetchId = ++reportFetch.current;
    setReportBankId(bankId);
    setReport(null);
    setReportError(false);
    setReportLoading(true);
    try {
      const res = await axios.get(`/api/bloodbank/${bankId}/reports`, { headers });
      if (fetchId === reportFetch.current) setReport(res.data?.data || null);
    } catch {
      if (fetchId === reportFetch.current) setReportError(true);
    } finally {
      if (fetchId === reportFetch.current) setReportLoading(false);
    }
  };

  useEffect(() => {
    if ((tab === "reports" || tab === "dashboard") && activeBank?.id) {
      fetchReport(activeBank.id);
    }
  }, [tab, activeBank?.id]);

  const fetchOrganizations = async () => {
    const headers = bearerAuthHeaders();
    if (!headers) return;
    setSettingsBusy(true);
    setOrganizationsError(false);
    try {
      const orgRes = await axios.get("/api/bloodbank/organizations", { headers });
      const list = orgRes.data?.data || [];
      setOrgs(list);
      setSettingsOrgId((prev) =>
        prev && list.some((o: any) => o.id === prev) ? prev : list[0]?.id || ""
      );
    } catch {
      setOrganizationsError(true);
    } finally {
      setSettingsBusy(false);
    }
  };

  useEffect(() => {
    if (tab === "settings" && getJwtFromCookie()) fetchOrganizations();
  }, [tab]);

  const loadStaff = async (orgId: string, signal?: AbortSignal) => {
    if (!orgId) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    const fetchId = ++staffFetch.current;
    setStaffLoading(true);
    setStaffError(false);
    setStaffList([]);
    try {
      const staffRes = await axios.get(`/api/bloodbank/organizations/${orgId}/staff`, { headers, signal });
      if (!signal?.aborted && fetchId === staffFetch.current) setStaffList(staffRes.data?.data || []);
    } catch {
      if (!signal?.aborted && fetchId === staffFetch.current) setStaffError(true);
    } finally {
      if (!signal?.aborted && fetchId === staffFetch.current) setStaffLoading(false);
    }
  };

  useEffect(() => {
    if (!settingsOrgId || tab !== "settings") return;
    const controller = new AbortController();
    void loadStaff(settingsOrgId, controller.signal);
    return () => controller.abort();
  }, [settingsOrgId, tab]);

  const createOrganization = async () => {
    if (!newOrgName.trim()) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({
        variant: "destructive",
        title: tr("Not signed in"),
        description: tr("Your session has no auth token. Please log in again."),
      });
      router.push("/login");
      return;
    }
    try {
      await axios.post("/api/bloodbank/organizations", { name: newOrgName.trim() }, { headers });
      setNewOrgName("");
      await fetchOrganizations();
    } catch {
      toast({ title: tr("Could not create organization."), variant: "destructive" });
    }
  };

  const addStaffMember = async () => {
    if (!staffEmail.trim() || !settingsOrgId) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({
        variant: "destructive",
        title: tr("Not signed in"),
        description: tr("Your session has no auth token. Please log in again."),
      });
      router.push("/login");
      return;
    }
    try {
      await axios.post(
        `/api/bloodbank/organizations/${settingsOrgId}/staff`,
        { email: staffEmail.trim(), role: staffRole },
        { headers }
      );
      toast({
        title: tr("Staff added"),
        description: tr("{0} can now operate branches linked to this organization.", [staffEmail.trim()]),
      });
      setStaffEmail("");
      const staffRes = await axios.get(`/api/bloodbank/organizations/${settingsOrgId}/staff`, { headers });
      setStaffList(staffRes.data?.data || []);
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Could not invite staff.";
      toast({
        variant: "destructive",
        title: tr("Invite failed"),
        description: tr(String(msg)),
      });
    }
  };

  useEffect(() => {
    setSettingsSlug(activeBank?.slug ?? "");
    const lang = normalizeReceiptLang(activeBank?.receiptLanguage);
    const layout = normalizeReceiptPrintLayout(activeBank?.receiptPrintLayout);
    setSettingsReceiptLang(lang);
    setSettingsReceiptPrintLayout(layout);
    setIssueReceiptLang(lang);
    setIssueReceiptPrintLayout(layout);
  }, [activeBank?.id, activeBank?.slug, activeBank?.receiptLanguage, activeBank?.receiptPrintLayout]);

  const saveReceiptSettings = async () => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({
        variant: "destructive",
        title: tr("Not signed in"),
        description: tr("Please log in again."),
      });
      router.push("/login");
      return;
    }
    setSettingsReceiptLangSaving(true);
    try {
      await axios.patch(
        `/api/bloodbank/${activeBank.id}`,
        {
          receiptLanguage: settingsReceiptLang,
          receiptPrintLayout: settingsReceiptPrintLayout,
        },
        { headers }
      );
      await fetchAccessible();
      setIssueReceiptLang(settingsReceiptLang);
      setIssueReceiptPrintLayout(settingsReceiptPrintLayout);
      toast({
        title: tr("Receipt settings saved"),
        description: tr("Default language and print layout for issue receipts updated."),
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: tr("Could not save"),
        description: err?.response?.data?.message || tr("Try again."),
      });
    } finally {
      setSettingsReceiptLangSaving(false);
    }
  };

  const savePublicSlug = async () => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({
        variant: "destructive",
        title: tr("Not signed in"),
        description: tr("Please log in again."),
      });
      router.push("/login");
      return;
    }
    setSettingsSlugSaving(true);
    try {
      await axios.patch(
        `/api/bloodbank/${activeBank.id}`,
        { slug: settingsSlug.trim() || null },
        { headers }
      );
      await fetchAccessible();
      toast({
        title: tr("Public URL saved"),
        description: tr("Your friendly page link is updated."),
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: tr("Could not save URL"),
        description: err?.response?.data?.message || tr("Try a different name."),
      });
    } finally {
      setSettingsSlugSaving(false);
    }
  };

  const linkBranchToOrg = async (organizationId: string | null) => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({
        variant: "destructive",
        title: tr("Not signed in"),
        description: tr("Your session has no auth token. Please log in again."),
      });
      router.push("/login");
      return;
    }
    await axios.patch(`/api/bloodbank/${activeBank.id}`, { organizationId }, { headers });
    await fetchAccessible();
  };
  return {
    RADIUS_OPTIONS,
    UNIT_DONOR_POOL,
    accessibleBanks,
    branchesLoading,
    branchesError,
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
    campsError,
    upcomingCampsOnly,
    setUpcomingCampsOnly,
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
    donorsError,
    fetchAccessible,
    fetchCamps,
    fetchDonors,
    fetchOrganizations,
    loadStaff,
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
    openIssueForRequest,
    openLinkDonorDialog,
    openReceiptPrint,
    openRequests,
    openRequestsGeoHint,
    openRequestsListUsedKmSort,
    openRequestsRadiusKm,
    openUnitLookup,
    openUnitQueue,
    openRequestQueue,
    openWalkinDialog,
    orgs,
    reloadCampDriveUnits,
    report: reportBankId === activeBank?.id ? report : null,
    reportError: reportBankId === activeBank?.id && reportError,
    reportLoading,
    requestsFiltersExpanded,
    requestsLoading,
    requestsError,
    requestView,
    setRequestView,
    updatingRequestId,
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
    organizationsError,
    staffLoading,
    staffError,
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
    unitsError,
    unitListBarcode,
    unitListPendingTest,
    unitListIssueable,
    issueUnitsLoading,
    issueUnitsError,
    retryIssueUnits,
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
  };
}
