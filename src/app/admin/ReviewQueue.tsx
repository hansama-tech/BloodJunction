"use client";
import { usePublicDate, usePublicText } from "@/lib/public-page-text";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import renderPublicRichText from "@/lib/public-rich-text";
import { publicWebsite } from "@/lib/public-directory";

const statusLabels = { PENDING: "Pending", APPROVED: "Approved", REJECTED: "Rejected" } as const;
type Status = keyof typeof statusLabels;
type Row = {
  id: string; title?: string; organization?: string; slug?: string | null; author?: string | null; status: Status;
  address?: string; fullAddress?: string; city?: string; district?: string; state?: string; pincode?: string;
  email?: string; mobileNo?: string; altMobileNo?: string; date?: string; time?: string; description?: string;
  website?: string; serviceTime?: string; image?: string; licenseDocUrl?: string;
  createdAt: string; updatedAt: string;
};

export default function ReviewQueue({ endpoint, title, onChange }: { endpoint: string; title: string; onChange: () => void }) {
  const uiText = usePublicText();
  const dateText = usePublicDate();
  const [status, setStatus] = useState<Status>("PENDING");
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Row[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<Row | null>(null);
  const [action, setAction] = useState<Status | null>(null);
  const [saving, setSaving] = useState(false);
  const [decisionError, setDecisionError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ status, q: query, page: String(page) });
    fetch(endpoint + "?" + params, { credentials: "same-origin", cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const json = await response.json();
        if (!response.ok || !json.success || !Array.isArray(json.data)) throw Error();
        if (controller.signal.aborted) return;
        if (!json.data.length && page > 1) { setPage(page - 1); return; }
        setRows(json.data);
        setHasNext(Boolean(json.hasNext));
      })
      .catch(() => { if (!controller.signal.aborted) setError("Could not load this queue."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [endpoint, status, query, page, attempt]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setQuery(draft.trim());
  }

  function close() {
    setSelected(null);
    setAction(null);
    setDecisionError("");
  }

  async function save() {
    if (!selected || !action || saving) return;
    setSaving(true);
    setDecisionError("");
    try {
      const response = await fetch(endpoint, {
        method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id, status: action, expectedStatus: selected.status, expectedUpdatedAt: selected.updatedAt }),
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || !json?.success) throw Error(json?.message || "Could not save the decision.");
      close();
      toast({ title: uiText(action === "PENDING" ? "Returned to review" : action === "APPROVED" ? "Submission approved" : "Submission rejected") });
      setAttempt((value) => value + 1);
      onChange();
    } catch (error) {
      setDecisionError(error instanceof Error ? error.message : "Could not save the decision.");
    } finally {
      setSaving(false);
    }
  }

  const fields = selected ? [
    ["Submitted", dateText(selected.createdAt)],
    ["Author", selected.author],
    ["Email", selected.email],
    ["Phone", selected.mobileNo],
    ["Alternate phone", selected.altMobileNo],
    ["Address", selected.address || selected.fullAddress],
    ["Region", [selected.city, selected.district, selected.state, selected.pincode].filter(Boolean).join(", ")],
    ["Event date", [selected.date, selected.time].filter(Boolean).join(" · ")],
    ["Service hours", selected.serviceTime],
  ] : [];
  const documents = selected ? [
    ["License document", publicWebsite(selected.licenseDocUrl)],
    ["Submitted image", publicWebsite(selected.image)],
    ["Website", publicWebsite(selected.website)],
  ] : [];
  const actions = selected?.status === "PENDING"
    ? [{ value: "APPROVED", label: uiText("Approve") }, { value: "REJECTED", label: uiText("Reject") }] as const
    : selected?.status === "APPROVED"
      ? [{ value: "REJECTED", label: uiText("Reject") }, { value: "PENDING", label: uiText("Return to review") }] as const
      : [{ value: "APPROVED", label: uiText("Approve") }, { value: "PENDING", label: uiText("Return to review") }] as const;

  return <section aria-label={title}>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      <Button variant="outline" size="sm" onClick={() => setAttempt((value) => value + 1)}>{uiText("Refresh")}</Button>
    </div>
    <div className="mb-3 flex flex-wrap justify-between gap-2">
      <div className="flex flex-wrap gap-1" role="group" aria-label={uiText("Review status")}>
        {(Object.keys(statusLabels) as Status[]).map((value) => <Button key={value} size="sm" variant={status === value ? "default" : "outline"} aria-pressed={status === value} onClick={() => { setStatus(value); setPage(1); }}>
          {uiText(statusLabels[value])}
        </Button>)}
      </div>
      <form onSubmit={search} className="flex min-w-0 max-w-full gap-1">
        <Input className="h-9 min-w-0" aria-label={uiText("Search submissions")} placeholder={uiText("Search submissions")} type="search" value={draft} maxLength={120} onChange={(event) => setDraft(event.target.value)} />
        <Button size="sm" variant="outline" type="submit" aria-label={uiText("Search")}><Search className="h-4 w-4" aria-hidden="true" /></Button>
        {query && <Button size="sm" variant="ghost" type="button" onClick={() => { setDraft(""); setQuery(""); setPage(1); }}>{uiText("Clear")}</Button>}
      </form>
    </div>
    {loading ? <p role="status" className="rounded-lg border border-slate-200 p-4 text-sm text-slate-600">{uiText("Loading submissions…")}</p>
      : error ? <div role="alert" className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">{uiText(error)}<Button variant="outline" size="sm" onClick={() => setAttempt((value) => value + 1)}>{uiText("Try again")}</Button></div>
      : rows.length === 0 ? <p className="rounded-lg border border-dashed border-slate-200 p-4 text-sm text-slate-600">{uiText("No submissions match this view.")}</p>
      : <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200">
        {rows.map((row) => <li className="flex items-start justify-between gap-2 p-3" key={row.id}>
          <div className="min-w-0">
            <p className="break-words font-medium text-slate-950">{row.organization || row.title}</p>
            <p className="mt-0.5 break-words text-xs text-slate-600">{[row.city || row.author, dateText(row.createdAt)].filter(Boolean).join(" · ")}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setSelected(row)}>{uiText("Review")}</Button>
        </li>)}
      </ul>}
    {!loading && !error && (hasNext || page > 1) && <div className="mt-3 flex items-center justify-between gap-2 text-sm">
      <span>{uiText("Page")} {page}</span>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" aria-hidden="true" />{uiText("Previous")}</Button>
        <Button size="sm" variant="outline" disabled={!hasNext} onClick={() => setPage(page + 1)}>{uiText("Next")}<ChevronRight className="h-4 w-4" aria-hidden="true" /></Button>
      </div>
    </div>}
    <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open && !saving) close(); }}>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-xl sm:max-w-xl">
        <DialogHeader className="pr-6 text-left">
          <DialogTitle className="break-words">{selected?.organization || selected?.title}</DialogTitle>
          <DialogDescription>{selected && uiText(statusLabels[selected.status])}</DialogDescription>
        </DialogHeader>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          {fields.filter(([, value]) => value).map(([label, value]) => <div className="min-w-0 rounded-md bg-slate-50 px-2 py-1.5" key={label}>
            <dt className="text-xs text-slate-600">{uiText(label ?? "")}</dt><dd className="break-words font-medium">{value}</dd>
          </div>)}
        </dl>
        {selected?.organization && !selected.licenseDocUrl && <p className="text-sm text-slate-600">{uiText("No license document was attached.")}</p>}
        {documents.some(([, href]) => href) && <div className="flex flex-wrap gap-2">
          {documents.map(([label, href]) => href && <Button variant="outline" size="sm" asChild key={label}>
            <a href={href} target="_blank" rel="noopener noreferrer">{uiText(label ?? "")}<ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" /></a>
          </Button>)}
        </div>}
        {selected?.description && <div className="max-h-64 space-y-2 overflow-auto break-words rounded-lg border border-slate-200 p-3 text-sm [&_a]:underline [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5">{renderPublicRichText(selected.description)}</div>}
        {action && <p className="rounded-md bg-amber-50 p-2 text-sm text-amber-900">
          {action === "APPROVED" ? uiText("This submission will appear publicly.") : action === "REJECTED" ? uiText("This submission will be hidden from public listings.") : uiText("This submission will be hidden and returned to the pending queue.")}
          {action !== "APPROVED" && selected?.organization && " " + uiText("Branch operations require approval.")}
        </p>}
        {decisionError && <div role="alert" className="text-sm text-rose-800">{uiText(decisionError)} <button type="button" className="underline" onClick={() => { close(); setAttempt((value) => value + 1); }}>{uiText("Reload queue")}</button></div>}
        <DialogFooter className="gap-2">
          {action ? <>
            <Button disabled={saving} variant="outline" onClick={() => { setAction(null); setDecisionError(""); }}>{uiText("Back")}</Button>
            <Button disabled={saving} variant={action === "REJECTED" ? "destructive" : "default"} onClick={() => void save()}>{saving ? uiText("Saving…") : uiText("Confirm decision")}</Button>
          </> : actions.map(({ value, label }) => <Button key={value} variant={value === "APPROVED" ? "default" : "outline"} size="sm" onClick={() => setAction(value)}>{label}</Button>)}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>;
}
