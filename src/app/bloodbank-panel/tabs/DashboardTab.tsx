"use client";

import { usePanelLocale, usePanelText } from "@/lib/bloodbank-panel-text";

import { PanelState } from "@/components/custom/bloodbank-panel/PanelState";

import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardList, Clock3, Droplet, FlaskConical, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBloodBankPanel } from "../BloodBankPanelContext";

const GROUPS = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"];

export function DashboardTab() {
  const tr = usePanelText();
  const locale = usePanelLocale();
  const dayLabel = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const { activeBank, report, reportLoading, reportError, fetchReport, openUnitQueue, openRequestQueue, selectPanelTab, setUpcomingCampsOnly } = useBloodBankPanel();

  if (!activeBank) {
    return (
      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-base font-semibold">{tr("No branch available")}</h2>
        <p className="mt-1 text-sm text-slate-600">{tr("Add a blood bank branch to manage its stock and requests.")}</p>
        <Button asChild size="sm" className="mt-3"><Link href="/add-bloodbank">{tr("Add branch")}</Link></Button>
      </section>
    );
  }

  if (!report) {
    return (
      <PanelState loading={!reportError} retry={reportError ? () => fetchReport(activeBank.id) : undefined}>
        {reportError ? tr("Could not load this branch’s dashboard.") : tr("Loading branch activity…")}
      </PanelState>
    );
  }

  const trackedStock = report.inventoryMode === "UNITS";
  const queue = [
    { label: tr("New requests"), value: report.requestsOpenNearby, icon: ClipboardList, onClick: () => openRequestQueue("open") },
    { label: tr("Claimed requests"), value: report.requestsClaimed, icon: ClipboardList, onClick: () => openRequestQueue("claimed") },
    { label: tr("Test results pending"), value: report.unitsPendingTest, icon: FlaskConical, onClick: () => openUnitQueue({ pendingTest: true }) },
    { label: tr("Stock expiring in 7 days"), value: report.unitsExpiredSoon, icon: Clock3, onClick: () => openUnitQueue({ status: "AVAILABLE", expiry: "soon" }) },
    { label: tr("Ready to issue"), value: report.unitsAvailable, icon: Droplet, onClick: () => openUnitQueue({ issueable: true }) },
    { label: tr("Upcoming camps"), value: report.upcomingCamps, icon: CalendarDays, onClick: () => { setUpcomingCampsOnly(true); selectPanelTab("camps"); } },
  ];
  const days: { date: string; collected: number; issued: number }[] = report.activity ?? [];
  const activityTotal = days.reduce((total, day) => total + day.collected + day.issued, 0);
  const activityMax = Math.max(1, ...days.flatMap((day) => [day.collected, day.issued]));

  return (
    <div className="space-y-3">
      {activeBank.status === "PENDING" && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          {tr("This branch is awaiting admin approval. Its public profile will appear after approval.")}
        </p>
      )}
      <section aria-labelledby="work-queue" className="bj-surface">
        <div className="flex items-center justify-between gap-2 px-3 pt-2.5 sm:px-4">
          <h2 id="work-queue" className="text-base font-semibold tracking-tight">{tr("Work queue")}</h2>
          <Button type="button" size="sm" variant="ghost" className="h-7 gap-1.5 px-2 text-xs" disabled={reportLoading} onClick={() => fetchReport(activeBank.id)}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />{" " + tr("Refresh")}
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 sm:px-4">
          {queue.map(({ label, value, icon: Icon, onClick }) => (
            <button key={label} type="button" onClick={onClick} className="group grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-1 gap-y-1 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-left transition-colors hover:border-rose-200 hover:bg-rose-50 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-700 sm:px-3">
              <span className="col-span-2 flex min-w-0 items-start gap-1.5 break-words text-xs font-medium leading-snug text-slate-700">
                <Icon className="mt-px h-3.5 w-3.5 shrink-0 text-rose-700" aria-hidden /> <span className="min-w-0">{label}</span>
              </span>
              <span className="text-2xl font-semibold leading-none tabular-nums tracking-tight text-slate-950">{value ?? 0}</span>
              <ArrowRight className="h-4 w-4 self-center text-slate-400 group-hover:text-rose-800" aria-hidden />
            </button>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <section aria-labelledby="group-stock" className="bj-surface">
          <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-200 px-3 py-2.5">
            <h2 id="group-stock" className="text-sm font-semibold">{tr("Stock by blood group")}</h2>
            <span className="text-xs font-medium text-slate-600">{trackedStock ? tr("From tracked bags") : tr("Manual counts")}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5 p-3">
            {GROUPS.map((group) => {
              const code = group.replace("−", "-");
              const count = report.stockByGroup?.[code] ?? 0;
              return (
                <button key={group} type="button" aria-label={tr("{0}, {1} units{2}", [group, count, count <= 2 ? ", low stock" : ""])} onClick={() => trackedStock ? openUnitQueue({ group: code, issueable: true }) : selectPanelTab("inventory")}
                  className={`min-h-14 rounded-md border px-1.5 py-1 text-left sm:px-2.5 ${
                    count <= 2 ? "border-amber-200 bg-amber-50 text-amber-950 hover:bg-amber-100" : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                  }`}>
                  <span className="block text-xs font-medium">{group}</span>
                  <span className="block text-lg font-semibold tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 px-3 py-2 text-xs text-slate-600">
            <span className="text-amber-900">{tr("Low stock · 2 units or fewer")}</span>
            {!trackedStock && report.lastStockUpdate && <span>{tr("Updated") + " "}{new Date(report.lastStockUpdate).toLocaleString(locale)}</span>}
          </div>
        </section>

        <section aria-labelledby="recent-activity" className="bj-surface">
          <div className="border-b border-slate-200 px-3 py-2.5">
            <h2 id="recent-activity" className="text-sm font-semibold">{tr("Bag activity") + " "}<span className="ml-1 text-xs font-normal text-slate-600">{tr("Last 7 days")}</span></h2>
          </div>
          {activityTotal === 0 ? (
            <p className="px-3 py-4 text-sm text-slate-600">{tr("No bags collected or issued in this period.")}</p>
          ) : (
            <div className="p-3">
              <div aria-hidden className="mb-2 grid h-24 grid-cols-7 items-end gap-1.5 border-b border-slate-200">
                {days.map((day) => (
                  <div key={day.date} className="flex h-full items-end justify-center gap-1">
                    <span className="w-2.5 rounded-t bg-slate-600 sm:w-3.5" style={{ height: `${day.collected / activityMax * 100}%` }} />
                    <span className="w-2.5 rounded-t bg-rose-700 sm:w-3.5" style={{ height: `${day.issued / activityMax * 100}%` }} />
                  </div>
                ))}
              </div>
              <ul className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-600">
                {days.map((day) => (
                  <li key={day.date} title={tr("{0} collected, {1} issued", [day.collected, day.issued])}>
                    {dayLabel.format(new Date(day.date))}
                    <span className="sr-only">, {day.collected}{" " + tr("collected,") + " "}{day.issued}{" " + tr("issued")}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex gap-3 text-xs text-slate-600">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-slate-600" />{" " + tr("Collected")}</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-rose-700" />{" " + tr("Issued")}</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
