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

type PanelTab = "dashboard" | "inventory" | "requests" | "donors" | "units" | "camps" | "reports" | "settings";

type WalkinGeo = {
  state: string;
  district: string;
  city: string;
  pincode: string;
  village: string;
  fullAddress: string;
  latitude: number | null;
  longitude: number | null;
};

function walkinGeoSeedFromBank(b: any): WalkinGeo {
  const city = String(b?.city ?? "").trim();
  return {
    state: String(b?.state ?? "").trim(),
    district: String(b?.district ?? "").trim(),
    city,
    pincode: String(b?.pincode ?? "").trim(),
    village: "",
    fullAddress: String(
      b?.fullAddress ??
        (`${b?.address ?? ""}, ${city}`.trim() || `${b?.organization ?? ""} ${city}`.trim())
    ).trim(),
    latitude: typeof b?.latitude === "number" ? b.latitude : null,
    longitude: typeof b?.longitude === "number" ? b.longitude : null,
  };
}

/** `datetime-local` value from an ISO-ish server string */
function isoToDatetimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Venue line saved on camp: map search address + optional landmark (village field). */
function campVenueAddressLine(loc: WalkinGeo): string {
  const core = loc.fullAddress.trim();
  const v = loc.village.trim();
  if (core && v) return `${core}, ${v}`;
  return core || v;
}

const RADIUS_OPTIONS: { label: string; value: string }[] = [
  { label: "District (no km filter)", value: "" },
  { label: "Within 10 km", value: "10" },
  { label: "Within 25 km", value: "25" },
  { label: "Within 50 km", value: "50" },
  { label: "Within 100 km", value: "100" },
];

const UNIT_DONOR_POOL: { label: string; value: "all" | "ready" | "soon" }[] = [
  { label: "All matches", value: "all" },
  { label: "Ready now", value: "ready" },
  { label: "Eligible soon (call ahead)", value: "soon" },
];

type BloodUnitUiStatus = "COLLECTED" | "TESTING" | "AVAILABLE" | "ISSUED" | "DISCARDED";

const UNIT_CARD_THEME: Record<
  BloodUnitUiStatus,
  { card: string; statusBadge: string; stripe: boolean; ribbon: string }
> = {
  COLLECTED: {
    card: "border-amber-200 bg-amber-50/60",
    statusBadge: "bg-amber-100 text-amber-950 border-amber-300",
    stripe: false,
    ribbon: "Collected",
  },
  TESTING: {
    card: "border-violet-200 bg-violet-50/55",
    statusBadge: "bg-violet-100 text-violet-900 border-violet-300",
    stripe: false,
    ribbon: "QC / lab",
  },
  AVAILABLE: {
    card: "border-emerald-200 bg-emerald-50/50",
    statusBadge: "bg-emerald-100 text-emerald-900 border-emerald-300",
    stripe: false,
    ribbon: "In stock",
  },
  ISSUED: {
    card: "border-sky-200 bg-sky-50/45",
    statusBadge: "bg-sky-100 text-sky-900 border-sky-300",
    stripe: false,
    ribbon: "Issued",
  },
  DISCARDED: {
    card: "border-slate-300 bg-slate-100/85 opacity-[0.93]",
    statusBadge: "bg-slate-300/95 text-slate-900 border-slate-400",
    stripe: true,
    ribbon: "Discarded",
  },
};

function unitCardTheme(status: string) {
  if (status === "COLLECTED" || status === "TESTING" || status === "AVAILABLE" || status === "ISSUED" || status === "DISCARDED") {
    return UNIT_CARD_THEME[status];
  }
  return {
    card: "border-gray-200 bg-gray-50/50",
    statusBadge: "bg-gray-100 text-gray-800 border-gray-300",
    stripe: false,
    ribbon: String(status || "Unknown"),
  };
}

export default function BloodBankPanelPage() {
  const router = useRouter();
  const [tab, setTab] = useState<PanelTab>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const [userData, setUserData] = useState<any>(null);
  const [openRequests, setOpenRequests] = useState<any[]>([]);
  const [claimedRequests, setClaimedRequests] = useState<any[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [donorsLoading, setDonorsLoading] = useState(false);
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
  const [unitListStatus, setUnitListStatus] = useState<string>("");
  const [unitListBloodGroup, setUnitListBloodGroup] = useState<string>("");
  const [unitListExpiryFilter, setUnitListExpiryFilter] = useState<"all" | "expired" | "notExpired">("all");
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

  const [campsLoading, setCampsLoading] = useState(false);
  const [camps, setCamps] = useState<any[]>([]);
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

  const [accessibleBanks, setAccessibleBanks] = useState<any[]>([]);
  const [selectedBankId, setSelectedBankId] = useState("");
  const [orgs, setOrgs] = useState<any[]>([]);
  const [newOrgName, setNewOrgName] = useState("");
  const [settingsOrgId, setSettingsOrgId] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState("STAFF");
  const [staffList, setStaffList] = useState<any[]>([]);
  const [settingsBusy, setSettingsBusy] = useState(false);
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
    try {
      const res = await axios.get("/api/bloodbank/accessible", { headers });
      setAccessibleBanks(res.data?.data || []);
    } catch {
      setAccessibleBanks([]);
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

  const navItems = useMemo<
    { id: PanelTab; label: string; icon: typeof LayoutDashboard; disabled?: boolean }[]
  >(
    () => [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "inventory", label: "Inventory", icon: Droplets, disabled: !activeBank },
      { id: "requests", label: "Requests", icon: ClipboardList },
      { id: "donors", label: "Donors", icon: Users },
      { id: "units", label: "Blood Units", icon: TestTubeIcon, disabled: !activeBank },
      { id: "camps", label: "Camps", icon: CalendarHeart, disabled: !activeBank },
      { id: "reports", label: "Reports", icon: BarChart3, disabled: !activeBank },
      { id: "settings", label: "Settings", icon: Settings },
    ],
    [activeBank]
  );

  const activeNavLabel = useMemo(
    () => navItems.find((item) => item.id === tab)?.label ?? "Blood Bank Panel",
    [navItems, tab]
  );

  const selectPanelTab = (id: PanelTab) => {
    const item = navItems.find((n) => n.id === id);
    if (item?.disabled) return;
    setTab(id);
    setMobileNavOpen(false);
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

  const fetchRequests = async (bankId: string) => {
    const headers = bearerAuthHeaders();
    setRequestsLoading(true);
    try {
      const openParams = new URLSearchParams({ scope: "open" });
      if (openRequestsRadiusKm) openParams.set("radiusKm", openRequestsRadiusKm);

      const [openRes, claimedRes] = await Promise.all([
        axios.get(`/api/bloodbank/${bankId}/requests?${openParams.toString()}`, { headers }),
        axios.get(`/api/bloodbank/${bankId}/requests?scope=claimed`, {
          headers,
        }),
      ]);
      setOpenRequests(openRes.data?.data || []);

      const m = openRes.data?.meta;
      const radiusSortUsed = m?.radiusKm != null && m?.mode === "radius";
      setOpenRequestsListUsedKmSort(Boolean(radiusSortUsed));
      if (m?.radiusKmIgnored) {
        setOpenRequestsGeoHint("Km filter skipped: save latitude/longitude on this branch in blood bank edit to enable distance sorting.");
      } else if (radiusSortUsed) {
        const extra =
          typeof m.appendedWithoutCoordinates === "number" ? m.appendedWithoutCoordinates : 0;
        const gpsNote =
          m.noneWithinRadiusShowingNearest === true
            ? `No OPEN requests fell inside ~${m.radiusKm} km—showing your district list sorted nearest-first by GPS. `
            : `Nearest-first inside ~${m.radiusKm} km when request pins exist. `;
        setOpenRequestsGeoHint(
          `${gpsNote}${
            extra > 0 ? `${extra} row(s) have no GPS and are listed after (same district).` : ""
          }`.trim()
        );
      } else {
        setOpenRequestsGeoHint(null);
      }

      setClaimedRequests(claimedRes.data?.data || []);
    } finally {
      setRequestsLoading(false);
    }
  };

  const updateRequest = async (requestId: string, action: "CLAIM" | "FULFILL" | "CANCEL") => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    await axios.patch(`/api/bloodrequest/${requestId}/bank`, { action, bloodBankId: activeBank.id }, { headers });
    await fetchRequests(activeBank.id);
  };

  useEffect(() => {
    if ((tab === "requests" || tab === "units" || issueDialogOpen) && activeBank?.id) {
      fetchRequests(activeBank.id);
    }
  }, [tab, activeBank?.id, openRequestsRadiusKm, issueDialogOpen]);

  const issueableRequests = useMemo(() => {
    const claimed = (claimedRequests || []).filter((r: any) => r.stage === "CLAIMED");
    const open = (openRequests || []).filter((r: any) => r.stage === "OPEN");
    return [...claimed, ...open];
  }, [claimedRequests, openRequests]);

  const availableUnitsForIssue = useMemo(() => {
    return (units || []).filter((u: any) => u.status === "AVAILABLE");
  }, [units]);

  const issueSelectedRequest = useMemo(() => {
    if (!issueRequestId) return null;
    return issueableRequests.find((r: any) => r.id === issueRequestId) ?? null;
  }, [issueRequestId, issueableRequests]);

  const issueExpectedUnits = useMemo(() => {
    if (!issueSelectedRequest) return null;
    return parseUnitsFromBloodQuantity(issueSelectedRequest.bloodQuantity);
  }, [issueSelectedRequest]);

  const issueUnitCountMismatch =
    issueExpectedUnits != null &&
    issueSelectedUnitIds.length > 0 &&
    issueSelectedUnitIds.length !== issueExpectedUnits;

  useEffect(() => {
    if (issueMode !== "request" || !issueRequestId) return;
    const r = issueableRequests.find((x: any) => x.id === issueRequestId);
    if (!r) return;
    setIssuePatientName(r.patientName || "");
    setIssueDoctorName(r.DoctorName || "");
    setIssueHospitalName([r.hospitalAddress, r.city, r.district].filter(Boolean).join(", "));
  }, [issueRequestId, issueMode, issueableRequests]);

  const fetchDonors = async (bankId: string) => {
    const headers = bearerAuthHeaders();
    setDonorsLoading(true);
    try {
      const params = new URLSearchParams();
      if (donorBloodGroup) params.set("bloodGroup", donorBloodGroup);
      if (onlyReadyToContactDonors) params.set("contactReady", "true");
      if (donorRadiusKm) params.set("radiusKm", donorRadiusKm);

      const res = await axios.get(`/api/bloodbank/${bankId}/donors?${params.toString()}`, { headers });
      const rows = res.data?.data || [];
      setDonors(rows);

      const m = res.data?.meta;
      if (typeof m?.restDays === "number") setDonorRestDays(m.restDays);
      if (m?.radiusKmIgnored) {
        setDonorGeoHint(
          "Km radius ignored: save latitude/longitude for this blood bank branch, then GPS distance will work."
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
            `${scanned} donor record(s) in this district matched your filters but none store map coordinates — the km radius list is empty. Use “District (no km filter)” to see them anyway, or start saving lat/lng on donor registration.`
          );
        } else if (rows.length === 0 && scanned > 0 && gps > 0) {
          setDonorGeoHint(
            `No donors inside ~${m.radiusKm} km. ${gps} donor(s) in district have GPS but are farther away—try a larger radius or “District (no km filter).”`
          );
        } else {
          setDonorGeoHint(
            `Nearest first within ~${m.radiusKm} km (district scope). Rows without latitude/longitude are hidden in this mode; ${gps} donors in results had coords.`
          );
        }
      } else {
        setDonorGeoHint(null);
      }
    } finally {
      setDonorsLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "donors" && activeBank?.id) {
      fetchDonors(activeBank.id);
    }
  }, [tab, activeBank?.id, donorBloodGroup, onlyReadyToContactDonors, donorRadiusKm]);

  const fetchUnits = async (bankId: string) => {
    const headers = bearerAuthHeaders();
    setUnitsLoading(true);
    try {
      const params = new URLSearchParams();
      if (unitListStatus) params.set("status", unitListStatus);
      if (unitListBloodGroup) params.set("bloodGroup", unitListBloodGroup);
      if (unitListCampId && unitListCampId !== "__branch_only") params.set("bloodBankCampId", unitListCampId);
      const qs = params.toString();
      const res = await axios.get(`/api/bloodbank/${bankId}/units${qs ? `?${qs}` : ""}`, { headers });
      setUnits(res.data?.data || []);
    } finally {
      setUnitsLoading(false);
    }
  };

  const createUnit = async () => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) return;
    if (!unitDonorPick?.id) {
      toast({
        variant: "destructive",
        title: "Donor required",
        description:
          "Search and select a registry donor, or tap Walk-in donor to save a profile — then Add unit.",
      });
      return;
    }
    if (unitDonorPick?.bloodGroup && unitBloodGroup !== unitDonorPick.bloodGroup) {
      toast({
        variant: "destructive",
        title: "Blood group mismatch",
        description: `Selected donor is ${unitDonorPick.bloodGroup} but unit is set to ${unitBloodGroup}. Please match and try again.`,
      });
      return;
    }
    if (unitDonorPick && (unitDonorPick.isAvailable === false || unitDonorPick.intervalEligible === false)) {
      const extra =
        unitDonorPick.intervalEligible === false && unitDonorPick.coolingOffUntil
          ? ` Cooling-off until ${unitDonorPick.coolingOffUntil}.`
          : "";
      toast({
        title: "Heads up: donor not ready",
        description: `This donor is marked not available or not interval-eligible.${extra} Unit entry will still be saved.`,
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
          title: "Donor record updated",
          description:
            "Last donation date set to today; donor marked not available — use Donors tab filters or availability API when they can donate again.",
        });
      }
      setUnitBarcode("");
      setUnitExpiry("");
      setUnitDonorPick(null);
      setUnitDonorQuery("");
      setUnitDonorSuggestions([]);
      await fetchUnits(activeBank.id);
      await fetchCamps(activeBank.id);
      if (tab === "donors" && activeBank.id) await fetchDonors(activeBank.id);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Check inputs and try again.";
      toast({ variant: "destructive", title: "Could not add unit", description: String(msg) });
    }
  };

  const openCampDriveWorkspace = (c: any) => {
    if (c?.status === "CANCELLED") {
      toast({
        variant: "destructive",
        title: "Cancelled camp",
        description: "You cannot bag units into a cancelled drive.",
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
        title: "Donor required",
        description: "Link a registry donor or save a walk-in profile before adding a collected bag.",
      });
      return;
    }

    if (campDeskDonorPick?.bloodGroup && campDeskBloodGroup !== campDeskDonorPick.bloodGroup) {
      toast({
        variant: "destructive",
        title: "Blood group mismatch",
        description: `Selected donor is ${campDeskDonorPick.bloodGroup} but unit is set to ${campDeskBloodGroup}.`,
      });
      return;
    }
    if (
      campDeskDonorPick &&
      (campDeskDonorPick.isAvailable === false || campDeskDonorPick.intervalEligible === false)
    ) {
      toast({
        title: "Donor readiness",
        description: "Saving unit anyway — donor may still be cooling off or unavailable on file.",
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
        title: "Unit recorded at drive",
        description: "Starts as Collected — not in branch stock yet. Advance to Testing, then Available when lab clears.",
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
      toast({ variant: "destructive", title: "Could not add drive unit", description: String(msg) });
    }
  };

  const bumpDriveUnitStatus = async (unitId: string, next: string) => {
    try {
      await axios.patch(`/api/bloodunit/${unitId}`, { status: next }, { headers: bearerAuthHeaders() });
      await reloadCampDriveUnits();
      if (activeBank?.id && tab === "units") await fetchUnits(activeBank.id);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || "Update failed.";
      toast({ variant: "destructive", title: "Status change blocked", description: String(msg) });
    }
  };

  const unitStatusActionLabel = (next: string) => {
    switch (next) {
      case "TESTING":
        return "Move to testing";
      case "AVAILABLE":
        return "Mark available";
      case "ISSUED":
        return "Issue";
      case "DISCARDED":
        return "Discard";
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
      toast({ variant: "destructive", title: "Cannot change status", description: String(msg) });
      throw err;
    }
  };

  const toggleIssueUnit = (unitId: string) => {
    setIssueSelectedUnitIds((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  const openIssueDialog = (unit?: any) => {
    setIssueRequestId("");
    setIssuePatientName("");
    setIssueDoctorName("");
    setIssueHospitalName("");
    setIssueCollectorName("");
    setIssueCollectorMobile("");
    setIssueTestingCharges("");
    setIssueSelectedUnitIds(unit?.id ? [unit.id] : []);
    setIssueMode(issueableRequests.length > 0 ? "request" : "manual");
    setIssueDialogOpen(true);
    if (activeBank?.id) fetchRequests(activeBank.id);
  };

  const closeIssueDialog = () => {
    setIssueDialogOpen(false);
    setIssueSaving(false);
  };

  const openReceiptPrint = async (receiptId: string) => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({ variant: "destructive", title: "Sign in required", description: "Please log in again." });
      return;
    }
    try {
      const res = await axios.get(`/api/bloodbank/${activeBank.id}/issue-receipt/${receiptId}`, { headers });
      if (res.data?.data) {
        setIssueReceiptData(res.data.data);
        setIssuePrintOpen(true);
      }
    } catch {
      toast({ variant: "destructive", title: "Could not load receipt", description: "Try again." });
    }
  };

  const confirmIssueUnit = async () => {
    if (!activeBank?.id) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({ variant: "destructive", title: "Sign in required", description: "Please log in again." });
      return;
    }
    if (issueSelectedUnitIds.length === 0) {
      toast({
        variant: "destructive",
        title: "Select units",
        description: "Choose at least one AVAILABLE unit to issue.",
      });
      return;
    }
    if (issueMode === "request" && !issueRequestId) {
      toast({
        variant: "destructive",
        title: "Select a request",
        description: "Pick a blood request or switch to manual entry.",
      });
      return;
    }
    if (issueMode === "manual" && !issuePatientName.trim()) {
      toast({
        variant: "destructive",
        title: "Patient name required",
        description: "Enter the patient name receiving blood.",
      });
      return;
    }

    const selectedReq = issueSelectedRequest;
    const selectedUnits = availableUnitsForIssue.filter((u: any) => issueSelectedUnitIds.includes(u.id));
    if (issueMode === "request" && selectedReq && selectedUnits.length > 0) {
      const mismatch = selectedUnits.some((u: any) => u.bloodGroup !== selectedReq.bloodGroup);
      if (mismatch) {
        toast({
          title: "Blood group mismatch",
          description: `Request is ${selectedReq.bloodGroup}. Some selected units differ — proceeding anyway.`,
        });
      }
      const expected = parseUnitsFromBloodQuantity(selectedReq.bloodQuantity);
      if (expected != null && selectedUnits.length !== expected) {
        toast({
          title: "Unit count differs from request",
          description: `Request asks for ${selectedReq.bloodQuantity} (${expected} bag${expected === 1 ? "" : "s"}). You selected ${selectedUnits.length} — check before saving.`,
        });
      }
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
        title: "Blood issued",
        description: `Receipt ${receipt?.receiptNumber || ""} — ${receipt?.unitCount || issueSelectedUnitIds.length} unit(s).`,
      });
      closeIssueDialog();
      await fetchUnits(activeBank.id);
      await fetchRequests(activeBank.id);
      if (receipt) {
        setIssueReceiptData(receipt);
        setIssuePrintOpen(true);
      }
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Issue failed",
        description: err?.response?.data?.message || "Could not create receipt.",
      });
    } finally {
      setIssueSaving(false);
    }
  };

  const handleUnitStatusClick = (unit: any, nextStatus: string) => {
    if (nextStatus === "ISSUED") {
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
        title: "Sign in required",
        description: "Your session token is missing. Please log in again.",
      });
      return;
    }
    if (!walkinLoc.state.trim() || !walkinLoc.district.trim()) {
      toast({
        variant: "destructive",
        title: "Donor location missing",
        description: "Search and select address, or tap “Use branch defaults”. State must stay the same as this branch.",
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
        title: "Complete the form",
        description:
          walkinMissing.length === 1
            ? `Enter ${walkinMissing[0]}.`
            : `Still needed: ${walkinMissing.join(", ")}.`,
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
              title: "Already registered",
              description:
                e?.response?.data?.message ||
                (campDriveOpen
                  ? "This mobile exists — donor linked for this drive. Use “Add collected bag” to log the unit."
                  : "This mobile exists — donor linked for this unit."),
            });
            return;
          }
        } catch {
          /* fall through */
        }
      }
      const msg =
        e?.response?.data?.message || e?.message || "Could not save walk-in donor.";
      toast({ variant: "destructive", title: "Walk-in failed", description: String(msg) });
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
        title: "Sign in required",
        description: "Your session token is missing. Please log in again.",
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
  }, [tab, activeBank?.id, unitListStatus, unitListBloodGroup, unitListCampId]);

  const fetchCamps = async (bankId: string) => {
    const headers = bearerAuthHeaders();
    setCampsLoading(true);
    try {
      const res = await axios.get(`/api/bloodbank/${bankId}/camps`, { headers });
      setCamps(res.data?.data || []);
    } finally {
      setCampsLoading(false);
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
        title: "Select camp location",
        description: "Search and pick a place so state and district are set.",
        variant: "destructive",
      });
      return;
    }
    const venueLine = campVenueAddressLine(campLoc) || String(activeBank.address ?? "").trim();
    if (!venueLine) {
      toast({ title: "Add a venue address", description: "Use search or landmark line.", variant: "destructive" });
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
    toast({ title: "Camp created" });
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
      toast({ title: "Title and start time are required", variant: "destructive" });
      return;
    }
    if (!campEditLoc.state.trim() || !campEditLoc.district.trim()) {
      toast({
        title: "Select camp location",
        description: "Search and pick a place so state and district are set.",
        variant: "destructive",
      });
      return;
    }
    const venueLine =
      campVenueAddressLine(campEditLoc) ||
      campEditLoc.fullAddress.trim() ||
      String(activeBank?.address ?? "").trim();
    if (!venueLine) {
      toast({ title: "Add a venue address", variant: "destructive" });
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
      toast({ title: "Camp updated" });
    } catch (e: any) {
      toast({
        title: "Could not update camp",
        description: e?.response?.data?.message || "Try again.",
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
    const headers = bearerAuthHeaders();
    setReportLoading(true);
    try {
      const res = await axios.get(`/api/bloodbank/${bankId}/reports`, { headers });
      setReport(res.data?.data || null);
    } finally {
      setReportLoading(false);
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
    try {
      const orgRes = await axios.get("/api/bloodbank/organizations", { headers });
      const list = orgRes.data?.data || [];
      setOrgs(list);
      setSettingsOrgId((prev) =>
        prev && list.some((o: any) => o.id === prev) ? prev : list[0]?.id || ""
      );
    } finally {
      setSettingsBusy(false);
    }
  };

  useEffect(() => {
    if (tab === "settings" && getJwtFromCookie()) fetchOrganizations();
  }, [tab]);

  useEffect(() => {
    const loadStaff = async () => {
      if (!settingsOrgId || tab !== "settings") return;
      const headers = bearerAuthHeaders();
      if (!headers) return;
      const staffRes = await axios.get(`/api/bloodbank/organizations/${settingsOrgId}/staff`, { headers });
      setStaffList(staffRes.data?.data || []);
    };
    loadStaff();
  }, [settingsOrgId, tab]);

  const createOrganization = async () => {
    if (!newOrgName.trim()) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({
        variant: "destructive",
        title: "Not signed in",
        description: "Your session has no auth token. Please log in again.",
      });
      router.push("/login");
      return;
    }
    await axios.post("/api/bloodbank/organizations", { name: newOrgName.trim() }, { headers });
    setNewOrgName("");
    await fetchOrganizations();
  };

  const addStaffMember = async () => {
    if (!staffEmail.trim() || !settingsOrgId) return;
    const headers = bearerAuthHeaders();
    if (!headers) {
      toast({
        variant: "destructive",
        title: "Not signed in",
        description: "Your session has no auth token. Please log in again.",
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
        title: "Staff added",
        description: `${staffEmail.trim()} can now operate branches linked to this organization.`,
      });
      setStaffEmail("");
      const staffRes = await axios.get(`/api/bloodbank/organizations/${settingsOrgId}/staff`, { headers });
      setStaffList(staffRes.data?.data || []);
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Could not invite staff.";
      toast({
        variant: "destructive",
        title: "Invite failed",
        description: String(msg),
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
        title: "Not signed in",
        description: "Please log in again.",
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
        title: "Receipt settings saved",
        description: "Default language and print layout for issue receipts updated.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Could not save",
        description: err?.response?.data?.message || "Try again.",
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
        title: "Not signed in",
        description: "Please log in again.",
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
        title: "Public URL saved",
        description: "Your friendly page link is updated.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Could not save URL",
        description: err?.response?.data?.message || "Try a different name.",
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
        title: "Not signed in",
        description: "Your session has no auth token. Please log in again.",
      });
      router.push("/login");
      return;
    }
    await axios.patch(`/api/bloodbank/${activeBank.id}`, { organizationId }, { headers });
    await fetchAccessible();
  };

  if (loading) return <CustomLoader />;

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
            <SheetContent side="left" className="glass-panel w-[85vw] sm:w-[350px]">
              <SheetHeader className="text-left pb-6 border-b border-gray-100">
                <SheetTitle className="text-2xl font-bold text-gray-900 mt-4">Panel Menu</SheetTitle>
              </SheetHeader>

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

        {tab === "dashboard" && (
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
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const).map((bg) => {
                      const n = report?.stockByGroup?.[bg] ?? 0;
                      const low = n <= 2;
                      return (
                        <div
                          key={bg}
                          className={`rounded-xl border px-2 py-2 text-center ${
                            low ? "border-amber-200 bg-amber-50" : "border-gray-100 bg-gray-50"
                          }`}
                        >
                          <p className="text-[10px] font-bold text-gray-500">{bg}</p>
                          <p className={`text-lg font-black tabular-nums ${low ? "text-amber-800" : "text-gray-900"}`}>{n}</p>
                        </div>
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
              </>
            )}
          </div>
        )}

        {tab === "inventory" &&
          (inventoryUserData ? (
            <ProBloodBank {...inventoryUserData} />
          ) : loading ? (
            <p className="text-gray-600">Loading…</p>
          ) : (
            <p className="text-gray-600">Select a branch or register a blood bank to manage inventory.</p>
          ))}

        {tab === "requests" && (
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
        )}

        {tab === "donors" && (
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
        )}

        {tab === "units" && (
          <div className="w-full animate-in fade-in duration-500">
            {!activeBank ? (
              <p className="text-gray-600">Please register a blood bank first.</p>
            ) : (
              <>
                <div className="rounded-2xl border border-gray-100 p-3 sm:p-4 bg-gray-50/90 mb-3 space-y-4">
                  <p className="text-sm font-black text-gray-900">Record new unit</p>

                  <PanelStepSection step={1} title="Donor" required>
                    <p className="text-xs text-gray-600">
                      Search 2+ characters (same district). Not listed?{" "}
                      <button
                        type="button"
                        className="font-bold text-primary hover:underline underline-offset-2"
                        onClick={openWalkinDialog}
                      >
                        Walk‑in donor
                      </button>
                    </p>
                    {!unitDonorPick ? (
                      <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                        Select or save a donor before bag details.
                      </p>
                    ) : null}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap gap-2 items-end">
                    <div className="flex flex-col gap-1 flex-1 w-full sm:w-auto ">
                      <label htmlFor="unit-donor-search" className="text-[11px] font-black text-gray-600">
                        Find donor
                      </label>
                      <input
                        id="unit-donor-search"
                        aria-label="Search donors for unit"
                        className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                        value={unitDonorQuery}
                        onChange={(e) => setUnitDonorQuery(e.target.value)}
                        placeholder="Name, email, mobile, username…"
                        autoComplete="off"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-black text-gray-600">Who to show</label>
                      <select
                        aria-label="Donor pool filter"
                        className="h-10 w-full sm:w-auto rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                        value={unitDonorPool}
                        onChange={(e) => setUnitDonorPool(e.target.value as "all" | "ready" | "soon")}
                      >
                        {UNIT_DONOR_POOL.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-black text-gray-600">Distance</label>
                      <select
                        aria-label="Max km from branch for donor search"
                        className="h-10 w-full sm:w-auto rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                        value={unitDonorSearchKm}
                        onChange={(e) => setUnitDonorSearchKm(e.target.value)}
                      >
                        {RADIUS_OPTIONS.map((o) => (
                          <option key={o.value || "none"} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-black text-gray-600">Not in list?</label>
                      <Button type="button" variant="outline" className="rounded-xl h-10 whitespace-nowrap" onClick={openWalkinDialog}>
                        Walk‑in donor
                      </Button>
                    </div>
                  </div>

                  {unitDonorSearchLoading ? (
                    <p className="text-xs text-gray-500">Searching…</p>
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
                                <span className="text-gray-500"> · ~{d.distanceKm} km</span>
                              ) : null}
                              {d.coolingOffUntil ? (
                                <span className="text-amber-800"> · eligible from {d.coolingOffUntil}</span>
                              ) : null}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : unitDonorQueryDebounced.length >= 2 && !unitDonorSearchLoading ? (
                    <p className="text-xs text-gray-500">
                      No registry matches — use <span className="font-semibold">Walk‑in donor</span> to add a profile.
                    </p>
                  ) : null}

                  {unitDonorPick ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-sm">
                      <span className="font-black text-emerald-950">Linked:</span>
                      <button
                        type="button"
                        aria-label={`View donor ${unitDonorPick.fullName}`}
                        className="font-bold text-primary hover:underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                        onClick={() => openDonorDetail(unitDonorPick.id)}
                      >
                        {unitDonorPick.fullName}
                      </button>
                      {unitDonorPick.isAvailable === false || unitDonorPick.intervalEligible === false ? (
                        <span className="inline-flex rounded-lg bg-amber-50 text-amber-900 border border-amber-100 px-2 py-0.5 text-[11px] font-black">
                          Not ready
                          {unitDonorPick.intervalEligible === false && unitDonorPick.coolingOffUntil
                            ? ` (until ${unitDonorPick.coolingOffUntil})`
                            : ""}
                        </span>
                      ) : null}
                      <Button type="button" variant="outline" className="rounded-lg h-8 text-xs" onClick={() => setUnitDonorPick(null)}>
                        Clear
                      </Button>
                    </div>
                  ) : null}
                  </PanelStepSection>

                  <PanelStepSection step={2} title="Bag details" disabled={!unitDonorPick}>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:flex lg:flex-wrap lg:items-end">
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="text-[11px] font-black text-gray-600">Blood group</label>
                        <select
                          aria-label="Select unit blood group"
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
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="text-[11px] font-black text-gray-600">Barcode (optional)</label>
                        <input
                          aria-label="Barcode"
                          className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                          value={unitBarcode}
                          onChange={(e) => setUnitBarcode(e.target.value)}
                          placeholder="e.g. BJ-000123"
                          disabled={!unitDonorPick}
                        />
                      </div>
                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="text-[11px] font-black text-gray-600">Expiry (optional)</label>
                        <input
                          type="date"
                          aria-label="Expiry date"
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
                      Add unit
                    </Button>
                    {availableUnitsForIssue.length > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-xl h-11 w-full sm:w-auto sm:min-w-[11rem] font-semibold order-2 sm:order-1"
                        onClick={() => openIssueDialog()}
                      >
                        Issue blood (receipt)
                      </Button>
                    ) : null}
                  </div>
                </div>

                <Accordion type="single" collapsible className="mb-3">
                  <AccordionItem value="units-guide" className="border border-gray-100 rounded-xl px-3 bg-gray-50/80">
                    <AccordionTrigger className="py-2.5 text-xs font-bold text-gray-600 hover:no-underline [&>svg]:h-4 [&>svg]:w-4">
                      How units, stock & camps work
                    </AccordionTrigger>
                    <AccordionContent className="text-xs text-gray-600 space-y-2 pb-3">
                      <p>
                        Status: <span className="font-semibold text-gray-800">Collected → Testing → Available → Issued</span> (discard
                        before issued if needed). Branch stock increases only at <span className="font-semibold">Available</span>.
                      </p>
                      <p>
                        <span className="font-semibold text-gray-800">1 unit = 1 bag</span> (~350 ml). Need ~600 ml? Issue 2 units.
                        Camp bags: use <span className="font-semibold">Drive workspace</span> on the Camps tab.
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>

                <PanelMobileFilters
                  expanded={unitFiltersExpanded}
                  onExpandedChange={setUnitFiltersExpanded}
                  active={
                    !!(unitListStatus ||
                      unitListBloodGroup ||
                      unitListExpiryFilter !== "all" ||
                      unitListCampId)
                  }
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <label className="text-[11px] font-black text-gray-600">Filter status</label>
                    <select
                      aria-label="Filter units by status"
                      className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                      value={unitListStatus}
                      onChange={(e) => setUnitListStatus(e.target.value)}
                    >
                      <option value="">All</option>
                      {["COLLECTED", "TESTING", "AVAILABLE", "ISSUED", "DISCARDED"].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1 min-w-0">
                    <label className="text-[11px] font-black text-gray-600">Filter group</label>
                    <select
                      aria-label="Filter units by blood group"
                      className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                      value={unitListBloodGroup}
                      onChange={(e) => setUnitListBloodGroup(e.target.value)}
                    >
                      <option value="">All</option>
                      {["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"].map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1 min-w-0">
                    <label className="text-[11px] font-black text-gray-600">Expiry</label>
                    <select
                      aria-label="Filter units by expiry"
                      className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                      value={unitListExpiryFilter}
                      onChange={(e) => setUnitListExpiryFilter(e.target.value as any)}
                    >
                      <option value="all">All</option>
                      <option value="notExpired">Not expired</option>
                      <option value="expired">Expired</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1 min-w-0 col-span-2 sm:col-span-1">
                    <label className="text-[11px] font-black text-gray-600">Camp drive</label>
                    <select
                      aria-label="Filter units by camp"
                      className="h-10 w-full lg:max-w-[280px] rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                      value={unitListCampId}
                      onChange={(e) => setUnitListCampId(e.target.value)}
                    >
                      <option value="">All units</option>
                      <option value="__branch_only">Branch only (no camp)</option>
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
                      onClick={() => {
                        setUnitListStatus("");
                        setUnitListBloodGroup("");
                        setUnitListExpiryFilter("all");
                        setUnitListCampId("");
                      }}
                    >
                      Clear filters
                    </Button>
                  )}
                </PanelMobileFilters>

                {unitsLoading ? (
                  <p className="text-gray-600">Loading units...</p>
                ) : units.length === 0 ? (
                  <p className="text-gray-600">No units added yet.</p>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {units
                      .filter((u: any) => {
                        if (unitListCampId === "__branch_only" && u.bloodBankCampId) return false;
                        return true;
                      })
                      .filter((u: any) => {
                        if (unitListExpiryFilter === "all") return true;
                        const expiry = u.expiryDate ? new Date(u.expiryDate) : null;
                        const isExpired = !!expiry && expiry.getTime() < Date.now();
                        if (unitListExpiryFilter === "expired") return isExpired;
                        if (unitListExpiryFilter === "notExpired") return !isExpired;
                        return true;
                      })
                      .map((u: any) => (
                      (() => {
                        const theme = unitCardTheme(u.status);
                        const expiry = u.expiryDate ? new Date(u.expiryDate) : null;
                        const isDiscarded = u.status === "DISCARDED";
                        const isExpired =
                          !isDiscarded &&
                          !!expiry &&
                          expiry.getTime() < Date.now() &&
                          u.status !== "ISSUED";
                        return (
                          <div
                            key={u.id}
                            className={[
                              "rounded-2xl border p-4 relative overflow-hidden",
                              theme.card,
                              isExpired ? "ring-2 ring-rose-400/70 ring-offset-2 ring-offset-white" : "",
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
                              Unit{" "}
                              <span className="ml-2 inline-flex rounded-lg bg-red-50 text-primary border border-red-100 px-2 py-0.5 text-[11px] font-black">
                                {u.bloodGroup}
                              </span>
                              <span
                                className={[
                                  "ml-2 inline-flex rounded-lg border px-2 py-0.5 text-[11px] font-black uppercase tracking-wide",
                                  theme.statusBadge,
                                ].join(" ")}
                              >
                                {u.status}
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
                                  EXPIRED
                                </span>
                              ) : null}
                            </p>
                            {u.camp?.title ? (
                              <p className="text-[11px] font-black text-teal-900 mt-1">
                                Camp drive: <span className="font-semibold">{u.camp.title}</span>
                                {u.camp.startAt ? (
                                  <span className="font-normal text-gray-600">
                                    {" "}
                                    · {new Date(u.camp.startAt).toLocaleDateString()}
                                  </span>
                                ) : null}
                              </p>
                            ) : (
                              <p className="text-[11px] text-gray-400 mt-1">Camp drive: Branch / not tagged</p>
                            )}
                            {(u.donorName || u.donorId) && (
                              <p className="text-sm text-gray-600 mt-1">
                                Donor:{" "}
                                {u.donorId ? (
                                  <button
                                    type="button"
                                    className="font-semibold text-primary hover:underline decoration-primary underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                                    aria-label={`View donor ${u.donorName || u.donorId}`}
                                    onClick={() => openDonorDetail(u.donorId)}
                                  >
                                    {u.donorName || u.donorId}
                                  </button>
                                ) : (
                                  <span className="font-semibold">{u.donorName}</span>
                                )}
                              </p>
                            )}
                            <p className="text-sm text-gray-600 mt-1">
                              Barcode: <span className="font-semibold">{u.barcode || "—"}</span>
                            </p>
                            {(u.status === "ISSUED" || u.issuedTo) && (
                              <div className="text-sm text-emerald-800 mt-1 font-semibold space-y-0.5">
                                <p>
                                  Issued to:{" "}
                                  <span className="font-bold">
                                    {u.issuedTo || u.bloodRequest?.patientName || "—"}
                                  </span>
                                </p>
                                {u.bloodIssueReceipt?.receiptNumber ? (
                                  <p className="text-xs">
                                    Receipt:{" "}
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
                                        • Collector: {u.bloodIssueReceipt.collectorName}
                                        {u.bloodIssueReceipt.collectorMobile
                                          ? ` (${u.bloodIssueReceipt.collectorMobile})`
                                          : ""}
                                      </span>
                                    ) : null}
                                  </p>
                                ) : null}
                                {u.issuedAt ? (
                                  <p className="text-xs font-normal text-gray-500">
                                    {new Date(u.issuedAt).toLocaleString()}
                                  </p>
                                ) : null}
                              </div>
                            )}
                            <p className="text-xs text-gray-500 mt-1">
                              Collected:{" "}
                              <span className="font-semibold">
                                {u.collectedAt ? new Date(u.collectedAt).toLocaleString() : "—"}
                              </span>
                              {u.expiryDate && (
                                <>
                                  {" "}
                                  • Expiry:{" "}
                                  <span className={["font-semibold", isExpired ? "text-rose-900" : ""].join(" ")}>
                                    {new Date(u.expiryDate).toLocaleDateString()}
                                  </span>
                                </>
                              )}
                            </p>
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
                                    ? "Issued — no further changes."
                                    : "Discarded — no further changes."}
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
        )}

        {tab === "camps" && (
          <div className="w-full animate-in fade-in duration-500">
            {!activeBank ? (
              <p className="text-gray-600">Please register a blood bank first.</p>
            ) : (
              <>
                <div className="space-y-4 mb-8">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black text-gray-900">Donation Camps</h3>
                      <p className="text-sm text-gray-600">Create and manage your blood donation camps.</p>
                      {activeBank ? (
                        <p className="text-xs font-bold text-gray-700 mt-1.5">
                          Branch ({activeBank.city}, {activeBank.district}):{" "}
                          <span className="text-gray-900">{activeBank.organization}</span>
                        </p>
                      ) : null}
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
                      <Plus className="h-4 w-4 mr-2" aria-hidden /> Add camp
                    </Button>
                  </div>

                  {campCreateFormOpen ? (
                  <div className="rounded-2xl border border-gray-100 p-4 sm:p-5 bg-gray-50 w-full flex flex-col gap-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
                      <div className="flex flex-col gap-1 sm:col-span-2 lg:col-span-5">
                        <label className="text-[11px] font-black text-gray-600">Title</label>
                        <input
                          aria-label="Camp title"
                          className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                          value={campTitle}
                          onChange={(e) => setCampTitle(e.target.value)}
                          placeholder="e.g. Mega Donation Drive"
                        />
                      </div>
                      <div className="flex flex-col gap-1 sm:col-span-1 lg:col-span-3">
                        <label className="text-[11px] font-black text-gray-600">Start</label>
                        <input
                          aria-label="Camp start datetime"
                          type="datetime-local"
                          className="h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm font-bold text-gray-800"
                          value={campStartAt}
                          onChange={(e) => setCampStartAt(e.target.value)}
                        />
                      </div>
                      <div className="flex flex-col gap-1 sm:col-span-1 lg:col-span-4">
                        <label className="text-[11px] font-black text-gray-600">End (optional)</label>
                        <input
                          aria-label="Camp end datetime"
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
                          Camp venue (search or branch default)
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
                            Use branch defaults
                          </Button>
                        ) : null}
                      </div>
                      <LocationSelector
                        key={`camp-loc-${campLocNonce}-${activeBank?.id ?? ""}`}
                        defaultAddress={[activeBank?.city, activeBank?.district, activeBank?.state, "India"].filter(Boolean).join(", ")}
                        placeholder="Search area, landmark, PIN…"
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
                        Same as donate-blood search — refine landmark below if needed.
                      </p>
                      <div className="bg-white rounded-xl border border-gray-100 p-2.5 sm:p-3 grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-2 text-[11px]">
                        <div>
                          <p className="font-black uppercase text-gray-400">State</p>
                          <p className="font-bold text-gray-900 truncate">{campLoc.state || "—"}</p>
                        </div>
                        <div>
                          <p className="font-black uppercase text-gray-400">District</p>
                          <p className="font-bold text-gray-900 truncate">{campLoc.district || "—"}</p>
                        </div>
                        <div>
                          <p className="font-black uppercase text-gray-400">City</p>
                          <p className="font-bold text-gray-900 truncate">{campLoc.city || "—"}</p>
                        </div>
                        <div>
                          <p className="font-black uppercase text-gray-400">Pin</p>
                          <p className="font-bold text-gray-900 tabular-nums">{campLoc.pincode || "—"}</p>
                        </div>
                        <div className="col-span-2 md:col-span-4">
                          <label htmlFor="camp-village" className="font-black uppercase text-gray-400">
                            Landmark / area (optional)
                          </label>
                          <input
                            id="camp-village"
                            type="text"
                            aria-label="Camp landmark or area"
                            className="mt-1 w-full h-8 rounded-lg border border-gray-200 bg-white px-2 text-[12px] font-bold text-gray-900"
                            placeholder="e.g. school hall, sector"
                            value={campLoc.village}
                            onChange={(e) => setCampLoc((prev) => ({ ...prev, village: e.target.value }))}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-3 sm:p-4">
                      <p className="text-[11px] font-black text-gray-600 mb-0.5">Assign staff (optional)</p>
                      <p className="text-[10px] text-gray-500 mb-2 leading-snug">
                        Selected people get an in-app notification plus email when they are assigned or when this camp&apos;s schedule or venue changes.
                      </p>
                      {campAssignableStaff.length === 0 ? (
                        <p className="text-xs text-gray-500 leading-snug">
                          Link this branch to an organization under Settings and add members there — they will appear here for
                          camp responsibility.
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
                          Description (optional)
                        </label>
                        <textarea
                          id="camp-description"
                          aria-label="Camp description"
                          rows={4}
                          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-800 resize-y min-h-[5.5rem]"
                          value={campDescription}
                          onChange={(e) => setCampDescription(e.target.value)}
                          placeholder="Notes for staff or donors…"
                        />
                      </div>
                      <div className="flex flex-col gap-2 min-w-0">
                        <span className="text-[11px] font-black text-gray-600">Banner (optional)</span>
                        {campBannerImageUrl ? (
                          <div className="relative w-full h-24 sm:h-[5.5rem] rounded-xl border border-gray-200 overflow-hidden bg-gray-100 shrink-0">
                            <img
                              src={sanitizeBannerImageUrl(campBannerImageUrl) ?? campBannerImageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              aria-label="Remove banner image"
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
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        className="rounded-xl h-11 w-full sm:w-auto sm:min-w-[10rem] px-6 font-black"
                        onClick={createCamp}
                        disabled={!campTitle || !campStartAt}
                      >
                        Create camp
                      </Button>
                    </div>
                  </div>
                  ) : null}
                </div>

                {campsLoading ? (
                  <p className="text-gray-600">Loading camps...</p>
                ) : camps.length === 0 ? (
                  <p className="text-gray-600">No camps created yet.</p>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {camps.map((c: any) => (
                      <div
                        key={c.id}
                        className={`rounded-2xl border border-gray-100 p-4 ${
                          normalizeCampBannerVariant(c.bannerVariant) === "B"
                            ? "border-l-[6px] border-l-teal-600"
                            : "border-l-[6px] border-l-red-500"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-wide mb-1">
                              Banner:{" "}
                              <span className="text-gray-700">{c.bannerImageUrl ? "Uploaded" : "Default art"}</span>
                            </p>
                            {activeBank ? (
                              <p className="text-[10px] font-bold text-teal-800/90 mb-0.5">
                                Branch: {activeBank.organization} · {activeBank.city}
                              </p>
                            ) : null}
                            <p className="font-black text-gray-900">{c.title}</p>
                            <p className="text-sm text-gray-600 mt-1">
                              {c.startAt ? new Date(c.startAt).toLocaleString() : "—"} •{" "}
                              <span className="font-semibold">{c.status}</span>
                            </p>
                            <p className="text-xs text-gray-500 mt-1">{c.address || `${c.city}, ${c.district}`}</p>
                            {c.endAt ? (
                              <p className="text-xs text-gray-500 mt-0.5">
                                Ends {new Date(c.endAt).toLocaleString()}
                              </p>
                            ) : null}
                            {Array.isArray(c.assignedStaff) && c.assignedStaff.length ? (
                              <p className="text-xs font-semibold text-gray-700 mt-1">
                                Assigned:{" "}
                                <span className="font-normal text-gray-600">
                                  {c.assignedStaff.map((s: { fullName?: string }) => s.fullName).filter(Boolean).join(", ")}
                                </span>
                              </p>
                            ) : null}
                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                              <p className="text-xs font-semibold text-gray-800">
                                Bags at this drive:{" "}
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
                                Drive workspace
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                className="rounded-lg h-8 px-3 text-[11px] font-black"
                                disabled={c.status === "CANCELLED"}
                                onClick={() => {
                                  setUnitListCampId(String(c.id));
                                  setTab("units");
                                }}
                              >
                                Units tab (filter)
                              </Button>
                            </div>
                            {c.description ? (
                              <p className="text-xs text-gray-600 mt-1 line-clamp-3">{c.description}</p>
                            ) : null}
                          </div>

                          <div className="flex flex-col gap-2 shrink-0">
                            <Button variant="outline" className="rounded-xl" onClick={() => openCampEdit(c)}>
                              Edit
                            </Button>
                            {c.status !== "COMPLETED" && (
                              <Button variant="outline" className="rounded-xl" onClick={() => updateCampStatus(c.id, "COMPLETED")}>
                                Mark completed
                              </Button>
                            )}
                            {c.status !== "CANCELLED" && (
                              <Button variant="outline" className="rounded-xl" onClick={() => updateCampStatus(c.id, "CANCELLED")}>
                                Cancel
                              </Button>
                            )}
                            {c.status !== "SCHEDULED" && (
                              <Button variant="outline" className="rounded-xl" onClick={() => updateCampStatus(c.id, "SCHEDULED")}>
                                Reschedule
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
        )}

        {tab === "reports" && (
          <div className="w-full animate-in fade-in duration-500">
            {!activeBank ? (
              <p className="text-gray-600">Please register a blood bank first.</p>
            ) : reportLoading ? (
              <p className="text-gray-600">Loading report...</p>
            ) : !report ? (
              <p className="text-gray-600">No report data.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total units", value: report.unitsTotal },
                  { label: "Available units", value: report.unitsAvailable },
                  { label: "Collected", value: report.unitsCollected },
                  { label: "In testing", value: report.unitsTesting },
                  { label: "Expiring in 7 days", value: report.unitsExpiredSoon },
                  { label: "Open requests nearby", value: report.requestsOpenNearby },
                  { label: "Claimed requests", value: report.requestsClaimed },
                  { label: "Fulfilled (last 30 days)", value: report.requestsFulfilledLast30Days },
                  { label: "Upcoming camps", value: report.upcomingCamps },
                ].map((k) => (
                  <div key={k.label} className="rounded-2xl border border-gray-100 p-5 bg-gray-50">
                    <p className="text-sm font-black text-gray-500">{k.label}</p>
                    <p className="text-3xl font-black text-gray-900 mt-2">{k.value ?? 0}</p>
                  </div>
                ))}
              </div>
            )}
            {activeBank?.id ? (
              <GovernmentReceiptExport
                bloodBankId={activeBank.id}
                bankName={activeBank.organization || "Blood Bank"}
                defaultLang={normalizeReceiptLang(activeBank.receiptLanguage)}
                defaultPrintLayout={normalizeReceiptPrintLayout(activeBank.receiptPrintLayout)}
              />
            ) : null}
          </div>
        )}

        {tab === "settings" && (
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
        )}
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

