"use client";
import { usePublicText } from "@/lib/public-page-text";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Bell, BookOpen, Building2, CalendarDays, Download, Droplets, Heart, LogOut, Newspaper, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { bearerAuthHeaders, clearClientAuthSession } from "@/lib/client-auth";
import Certificate, { type CertificateRef } from "@/components/custom/Certificate";
import ProfileInfo from "@/components/custom/ProfileInfo";
import ProBloodDonar from "@/components/custom/ProBloodDonar";
import ProBloodRequest from "@/components/custom/ProBloodRequest";
import { ProfileBanks, ProfileSubmissions } from "./ProfileActivity";
import type { ProfileData, ProfileDonor } from "./profile-types";

const sections = [
  { id: "account", label: "Profile", icon: User, legacy: "profile-info" },
  { id: "donations", label: "Donations", icon: Droplets, legacy: "blood-donation" },
  { id: "requests", label: "Blood requests", icon: Heart, legacy: "blood-request" },
  { id: "banks", label: "Blood banks", icon: Building2, legacy: "blood-bank" },
  { id: "events", label: "Events", icon: CalendarDays, legacy: "event" },
  { id: "news", label: "News", icon: Newspaper },
  { id: "blogs", label: "Blogs", icon: BookOpen },
] as const;

type Section = (typeof sections)[number]["id"];

export default function ProfileClient() {
  const uiText = usePublicText();
  const router = useRouter();
  const certificate = useRef<CertificateRef>(null);
  const [section, setSection] = useState<Section>("account");
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [canAccessBankPanel, setCanAccessBankPanel] = useState(false);
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);

  useEffect(() => {
    const updateSection = () => {
      const hash = window.location.hash.slice(1);
      setSection(sections.find((section) => section.id === hash || ("legacy" in section && section.legacy === hash))?.id ?? "account");
    };
    updateSection();
    window.addEventListener("hashchange", updateSection);
    window.addEventListener("popstate", updateSection);
    return () => {
      window.removeEventListener("hashchange", updateSection);
      window.removeEventListener("popstate", updateSection);
    };
  }, []);

  function selectSection(next: Section) {
    setSection(next);
    if (next !== section) window.history.pushState(null, "", "/profile#" + next);
  }

  const onSessionExpired = useCallback(() => {
    clearClientAuthSession();
    setProfile(null);
    router.replace("/login?next=" + encodeURIComponent("/profile" + window.location.hash));
  }, [router]);

  const loadProfile = useCallback(async (signal?: AbortSignal) => {
    const headers = bearerAuthHeaders();
    if (!headers) return onSessionExpired();
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.get<{ userData: ProfileData }>("/api/user/register?view=dashboard", { headers, signal });
      if (signal?.aborted) return;
      setProfile(data.userData);

      if (data.userData.bloodBanks.some((bank) => bank.status === "APPROVED")) setCanAccessBankPanel(true);
      else axios.get("/api/bloodbank/accessible", { headers, signal }).then(({ data }) => {
        if (!signal?.aborted) setCanAccessBankPanel(Boolean(data.data?.length));
      }).catch(() => {});
    } catch (error) {
      if (signal?.aborted) return;
      if (axios.isAxiosError(error) && [401, 404].includes(error.response?.status ?? 0)) return onSessionExpired();
      setError("Could not load your dashboard. Try again.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [onSessionExpired]);

  useEffect(() => {
    const controller = new AbortController();
    void loadProfile(controller.signal);
    return () => controller.abort();
  }, [loadProfile]);

  async function downloadCertificate(donor: ProfileDonor, donationCount: number) {
    if (!certificate.current || generatingFor) return;
    setGeneratingFor(donor.id);
    try {
      await certificate.current.downloadCertificate({
        fullName: donor.fullName, bloodType: donor.bloodGroup, donationCount,
      });
    } catch {
      toast({ title: uiText("Could not download the certificate"), description: uiText("Try again."), variant: "destructive" });
    } finally {
      setGeneratingFor(null);
    }
  }

  return (
    <main className="bj-page-compact">
      <div className="bj-container">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="bj-title">{uiText("My dashboard")}</h1>
            {profile && <p className="mt-0.5 text-sm text-slate-600">{uiText("Manage your account and blood donation activity.")}</p>}
          </div>
          {profile && <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm"><a href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer"><Bell className="mr-1.5 h-4 w-4" aria-hidden="true" />{uiText("Telegram alerts")}</a></Button>
            <Button variant="ghost" size="sm" onClick={() => {
              clearClientAuthSession();
              window.location.replace("/");
            }}><LogOut className="mr-1.5 h-4 w-4" aria-hidden="true" />{uiText("Sign out")}</Button>
          </div>}
        </div>

        {error && <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
          {uiText(error)}<Button variant="outline" size="sm" disabled={loading} onClick={() => void loadProfile()}>{uiText("Try again")}</Button>
        </div>}

        {loading && !profile && <div role="status" aria-label={uiText("Loading dashboard")} className="grid gap-3 md:grid-cols-[12rem_minmax(0,1fr)]"><Skeleton className="h-20" /><Skeleton className="h-44" /></div>}
        {profile && <>
          <Certificate ref={certificate} />
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:px-4">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar><AvatarFallback className="bg-rose-50 font-semibold text-primary">{(profile.fullName || profile.email).trim().split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("")}</AvatarFallback></Avatar>
              <div className="min-w-0">
                <p className="break-words font-semibold text-slate-950">{profile.fullName || profile.email}</p>
                {profile.userName && <p className="break-words text-sm text-slate-600">@{profile.userName}</p>}
              </div>
            </div>
            {profile.recordedDonations.length > 0 && <Button variant="outline" size="sm" onClick={() => selectSection("donations")}>
              <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />{uiText("Donation certificates")}
            </Button>}
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[12rem_minmax(0,1fr)]">
            <nav aria-label={uiText("Dashboard sections")} className="bj-workspace-nav">
              {sections.map(({ id, label, icon: Icon }) => (
                <a key={id} href={"#" + id} aria-current={section === id ? "page" : undefined} onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                  event.preventDefault();
                  selectSection(id);
                }} className="bj-workspace-nav-item">
                  <Icon className="h-4 w-4" aria-hidden="true" />{uiText(label)}
                </a>
              ))}
            </nav>
            <div className="min-w-0 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "donations", label: uiText("Collections"), count: profile.recordedDonations.length },
                  { id: "requests", label: uiText("Requests"), count: profile.requests.length },
                  { id: "banks", label: uiText("Blood banks"), count: profile.bloodBanks.length },
                ].map(({ id, label, count }) => <button key={id} type="button" onClick={() => selectSection(id as Section)} className="min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-2 text-left hover:border-rose-200 sm:px-3">
                  <span className="block text-lg font-semibold text-slate-950">{count}</span><span className="block text-xs text-slate-600">{label}</span>
                </button>)}
              </div>
              <div className="bj-card">
                {section === "account" && <ProfileInfo profile={profile} onSessionExpired={onSessionExpired} onSave={(details) => {
                  setProfile((current) => current && { ...current, ...details });
                }} />}
                {section === "donations" && <ProBloodDonar userId={profile.id} donors={profile.donors} donations={profile.recordedDonations} generatingFor={generatingFor} onDownloadCertificate={downloadCertificate} onSessionExpired={onSessionExpired} onAvailability={(isAvailable) => {
                  setProfile((current) => current && { ...current, donors: current.donors.map((donor) => ({ ...donor, isAvailable })) });
                }} />}
                {section === "requests" && <ProBloodRequest requests={profile.requests} onSessionExpired={onSessionExpired} onRefresh={() => void loadProfile()} onUpdate={(updated) => {
                  setProfile((current) => current && { ...current, requests: current.requests.map((request) => request.id === updated.id ? { ...request, status: updated.status, stage: updated.stage } : request) });
                }} />}
                {section === "banks" && <ProfileBanks banks={profile.bloodBanks} canAccessBankPanel={canAccessBankPanel} />}
                {section === "events" && <ProfileSubmissions kind="events" posts={profile.events} />}
                {section === "news" && <ProfileSubmissions kind="news" posts={profile.newses} />}
                {section === "blogs" && <ProfileSubmissions kind="blogs" posts={profile.blogs} />}
              </div>
            </div>
          </div>
        </>}
      </div>
    </main>
  );
}
