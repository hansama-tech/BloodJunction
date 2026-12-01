"use client";
import { usePublicText } from "@/lib/public-page-text";

import { useEffect, useState } from "react";
import { BookOpen, Building2, CalendarDays, ClipboardList, Droplets, HeartPulse, Inbox, Newspaper, Settings } from "lucide-react";
import ReviewQueue from "./ReviewQueue";
import ActivityLog from "./ActivityLog";
import ManageBloodDonar from "@/components/custom/ManageBloodDonar";
import ManageBloodRequest from "@/components/custom/ManageBloodRequest";
import ManageContact from "@/components/custom/ManageContact";
import AdminSettings from "@/components/custom/AdminSettings";
import { useStats } from "@/lib/useStats";

const queues = [
  { id: "banks", label: "Blood banks", endpoint: "/api/bloodbank/status", icon: Building2, count: "totalPendingBloodBank" },
  { id: "events", label: "Events", endpoint: "/api/event/status", icon: CalendarDays, count: "totalPendingEvent" },
  { id: "news", label: "News", endpoint: "/api/news/status", icon: Newspaper, count: "totalPendingNews" },
  { id: "blogs", label: "Blogs", endpoint: "/api/blogs/status", icon: BookOpen, count: "totalPendingBlogs" },
] as const;
const sections = [
  ...queues,
  { id: "donors", label: "Donors", icon: Droplets },
  { id: "requests", label: "Blood requests", icon: HeartPulse },
  { id: "support", label: "Support messages", icon: Inbox },
  { id: "settings", label: "Settings", icon: Settings },
  { id: "activity", label: "Activity log", icon: ClipboardList },
] as const;

export default function AdminPage() {
  const uiText = usePublicText();
  const [section, setSection] = useState<(typeof sections)[number]["id"]>("banks");
  const [revision, setRevision] = useState(0);
  const { data: stats, error } = useStats(revision);

  useEffect(() => {
    function update() {
      const id = window.location.hash.slice(1);
      setSection(sections.find((item) => item.id === id)?.id ?? "banks");
    }
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const queue = queues.find((item) => item.id === section);

  return <main className="bj-page-compact">
    <div className="bj-container">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div><h1 className="bj-title">{uiText("BloodJunction Admin")}</h1><p className="mt-0.5 text-sm text-slate-600">{uiText("Review submissions and manage platform operations.")}</p></div>
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label={uiText("Admin sections")} className="bj-workspace-nav md:sticky md:top-[4.25rem] md:max-h-[calc(100dvh-5rem)] md:overflow-y-auto">
          {sections.map((item) => {
            const count = "count" in item ? stats?.[item.count] : undefined;
            return <a key={item.id} href={"#" + item.id} aria-current={section === item.id ? "page" : undefined} className="bj-workspace-nav-item">
              <item.icon className="h-4 w-4" aria-hidden="true" />{uiText(item.label)}
              {count !== undefined && count > 0 && <span className="ml-auto rounded-md bg-amber-50 px-1.5 py-0.5 text-xs text-amber-900" aria-label={uiText("{0} pending", [count])}>{count}</span>}
            </a>;
          })}
        </nav>
        <div className="min-w-0 space-y-3">
          <dl className="grid grid-cols-3 gap-2">
            {[["Registered users", stats?.totalUser], ["Blood donors", stats?.totalBloodDonors], ["Blood requests", stats?.totalBloodRequest]].map(([label, value]) => <div key={label} className="rounded-lg border border-slate-200 bg-white p-2 sm:px-3"><dt className="text-xs text-slate-600">{uiText(String(label))}</dt><dd className="mt-1 text-lg font-semibold text-slate-950">{value ?? "—"}</dd></div>)}
          </dl>
          {error && <p role="status" className="text-sm text-slate-600">{uiText("Platform counts are currently unavailable.")}</p>}
          <div className="bj-card">
            {queue && <ReviewQueue key={queue.id} title={uiText(queue.label)} endpoint={queue.endpoint} onChange={() => setRevision((value) => value + 1)} />}
            {section === "donors" && <><h2 className="mb-3 text-lg font-semibold">{uiText("Registered donors")}</h2><ManageBloodDonar /></>}
            {section === "requests" && <><h2 className="mb-3 text-lg font-semibold">{uiText("Open blood requests")}</h2><ManageBloodRequest /></>}
            {section === "support" && <><h2 className="mb-3 text-lg font-semibold">{uiText("Support messages")}</h2><ManageContact /></>}
            {section === "settings" && <AdminSettings />}
            {section === "activity" && <ActivityLog />}
          </div>
        </div>
      </div>
    </div>
  </main>;
}
