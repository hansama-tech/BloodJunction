"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePublicDate, usePublicText } from "@/lib/public-page-text";
import { activityActions, activitySources, type AdminActivityEntry } from "@/lib/admin-activity";
import { submissionApprovalCategories } from "@/lib/submission-approval";

const filterOptions = [
  { key: "category", label: "Category", entries: submissionApprovalCategories.map(({ key, label }) => [key, label]) },
  { key: "action", label: "Action", entries: Object.entries(activityActions) },
  { key: "source", label: "Approval source", entries: Object.entries(activitySources) },
] as const;

export default function ActivityLog() {
  const text = usePublicText();
  const date = usePublicDate();
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({ category: "", action: "", source: "" });
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [entries, setEntries] = useState<AdminActivityEntry[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    const params = new URLSearchParams({ ...filters, q: query, page: String(page) });
    fetch("/api/admin/activity?" + params, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok || !payload.success || !Array.isArray(payload.data)) throw new Error();
        if (controller.signal.aborted) return;
        setEntries(payload.data);
        setHasNext(Boolean(payload.hasNext));
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [filters, page, query, revision]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery(draft.trim());
    setPage(1);
  }

  return (
    <section className="space-y-3" aria-labelledby="admin-activity-heading">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="admin-activity-heading" className="bj-section-title">{text("Activity log")}</h2>
          <p className="bj-description">{text("Review approval decisions and automatic approval setting changes.")}</p>
        </div>
        <Button variant="outline" size="sm" disabled={status === "loading"} onClick={() => setRevision((n) => n + 1)}>{text("Refresh")}</Button>
      </div>
      <form className="flex flex-wrap items-end gap-2" onSubmit={search}>
        <div className="min-w-0 flex-1 space-y-1">
          <Label htmlFor="activity-search">{text("Search activity")}</Label>
          <Input id="activity-search" type="search" maxLength={120} value={draft} onChange={(event) => setDraft(event.target.value)}
            placeholder={text("Submission title, ID or admin account")} />
        </div>
        <Button type="submit">{text("Search")}</Button>
      </form>
      <div className="grid gap-2 sm:grid-cols-3">
        {filterOptions.map(({ key, label, entries }) => (
          <div key={key} className="min-w-0 space-y-1">
            <Label htmlFor={"activity-" + key}>{text(label)}</Label>
            <select id={"activity-" + key} value={filters[key]}
              className="h-10 w-full rounded-md border border-input bg-white px-2 text-base focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
              onChange={(event) => {
                setFilters({ ...filters, [key]: event.target.value });
                setPage(1);
              }}>
              <option value="">{text("All")}</option>
              {entries.map(([value, name]) => <option key={value} value={value}>{text(name)}</option>)}
            </select>
          </div>
        ))}
      </div>
      {status === "loading" && <p className="bj-empty" role="status">{text("Loading activity…")}</p>}
      {status === "error" && <p className="bj-empty" role="alert">{text("Could not load the activity log.")}</p>}
      {status === "ready" && (
        <>
          {entries.length === 0 ? <p className="bj-empty">{text("No activity found.")}</p> :
            <ul className="bj-surface divide-y divide-slate-200">
              {entries.map((entry) => {
                const label = submissionApprovalCategories.find(({ key }) => key === entry.category)?.label ?? entry.category;
                return <li key={entry.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-3 py-2.5 text-sm">
                  <div className="min-w-0 break-words">
                    <p className="font-semibold text-slate-950">{text(activityActions[entry.action])} · {text(label)}</p>
                    {entry.targetLabel && <p className="text-slate-700">{entry.targetLabel}</p>}
                    {entry.targetId && <p className="text-xs text-slate-600">{text("Submission ID")} {entry.targetId}</p>}
                  </div>
                  <div className="min-w-0 break-words text-xs text-slate-600">
                    <time dateTime={entry.createdAt}>{date(entry.createdAt, { dateStyle: "medium", timeStyle: "short" })}</time>
                    <p>{text(activitySources[entry.source])} · {entry.actor ?? text("System")}</p>
                  </div>
                </li>;
              })}
            </ul>}
          {(page > 1 || hasNext) && <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600">{text("Page")} {page}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage((n) => n - 1)}>{text("Previous")}</Button>
              <Button size="sm" variant="outline" disabled={!hasNext} onClick={() => setPage((n) => n + 1)}>{text("Next")}</Button>
            </div>
          </div>}
        </>
      )}
    </section>
  );
}
