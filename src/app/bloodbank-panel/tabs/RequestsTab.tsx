"use client";

import { usePanelText } from "@/lib/bloodbank-panel-text";

import { PanelState } from "@/components/custom/bloodbank-panel/PanelState";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useBloodBankPanel } from "../BloodBankPanelContext";
import type { RequestView } from "../panel-types";

const VIEWS: { id: RequestView; label: string }[] = [
  { id: "open", label: "New" },
  { id: "claimed", label: "Claimed" },
  { id: "partial", label: "Partially issued" },
  { id: "fulfilled", label: "Fulfilled" },
];

export function RequestsTab() {
  const tr = usePanelText();
  const {
    RADIUS_OPTIONS, activeBank, claimedRequests, fetchRequests, openRequests, openRequestsGeoHint,
    openRequestsRadiusKm, openIssueForRequest, requestView, requestsError, requestsLoading,
    setOpenRequestsRadiusKm, setRequestView, updateRequest, updatingRequestId,
  } = useBloodBankPanel();

  if (!activeBank) {
    return <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">{tr("Select or add a branch to view requests.")}</p>;
  }

  const claimed = claimedRequests.filter((request) => request.stage === "CLAIMED");
  const groups = {
    open: openRequests,
    claimed,
    partial: claimed.filter((request) => (request.unitProgress?.issuedUnits ?? 0) > 0),
    fulfilled: claimedRequests.filter((request) => request.stage === "FULFILLED"),
  };
  const visible = groups[requestView];

  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-2.5 py-2">
        <div role="group" aria-label={tr("Request status")} className="flex flex-wrap gap-1">
          {VIEWS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={requestView === id}
              onClick={() => setRequestView(id)}
              className={cn("min-h-9 rounded-md px-2 text-xs font-medium", requestView === id ? "bg-rose-50 text-rose-900" : "text-slate-700 hover:bg-slate-100")}
            >
              {tr(label)} {!requestsLoading && !requestsError && <span className="ml-0.5 tabular-nums text-slate-600">{groups[id].length}</span>}
            </button>
          ))}
        </div>
        {requestView === "open" && (
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            {tr("Distance")}
            <select value={openRequestsRadiusKm} onChange={(event) => setOpenRequestsRadiusKm(event.target.value)} className="h-9 rounded-md border border-slate-200 bg-white px-2">
              {RADIUS_OPTIONS.map((option) => <option key={option.value || "district"} value={option.value}>{tr(option.label)}</option>)}
            </select>
          </label>
        )}
      </div>

      {requestView === "open" && openRequestsGeoHint && !requestsLoading && !requestsError && (
        <p className="border-b border-slate-100 px-3 py-2 text-xs text-slate-600">{openRequestsGeoHint}</p>
      )}

      {requestsLoading ? (
        <PanelState loading className="m-2.5">{tr("Loading requests…")}</PanelState>
      ) : requestsError ? (
        <PanelState retry={() => fetchRequests(activeBank.id)} className="m-2.5">{tr("Could not load requests.")}</PanelState>
      ) : visible.length === 0 ? (
        <PanelState className="m-2.5">{tr("No requests in this view.")}</PanelState>
      ) : (
        <ul className="divide-y divide-slate-100">
          {visible.map((request) => {
            const progress = request.unitProgress;
            const busy = updatingRequestId === request.id;
            return (
              <li key={request.id} className="grid gap-2.5 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(10rem,0.5fr)_auto] lg:items-center">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="flex h-9 w-10 shrink-0 items-center justify-center rounded-md bg-rose-50 text-xs font-semibold text-rose-900">{request.bloodGroup}</span>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold">{request.patientName}</p>
                    <p className="break-words text-xs text-slate-600">{[request.hospitalAddress, request.city, typeof request.distanceKm === "number" ? `${request.distanceKm} km` : null].filter(Boolean).join(" · ")}</p>
                    <p className="text-xs text-slate-600">{[request.needDate && tr("Needed {0}", [request.needDate]), request.priorityType && tr(request.priorityType)].filter(Boolean).join(" · ")}</p>
                  </div>
                </div>
                <div className="text-xs text-slate-600">
                  <p>{progress?.requestedUnits ?? request.bloodQuantity ?? "—"}{progress?.requestedUnits != null ? tr(" requested") : ""} · {progress?.issuedUnits ?? 0}{" " + tr("issued")}</p>
                  {request.stage !== "FULFILLED" && progress?.remainingUnits != null && (
                    <p className="font-semibold text-slate-900">{progress.remainingUnits}{" " + tr("remaining")}</p>
                  )}
                  {request.stage === "FULFILLED" && <p className="font-medium text-emerald-800">{tr("Fulfilled")}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
                  {request.mobileNo && <Button asChild size="sm" variant="ghost" className="h-8 px-2"><a href={`tel:${request.mobileNo}`}>{tr("Call contact")}</a></Button>}
                  {request.stage === "OPEN" && (
                    <Button size="sm" disabled={Boolean(updatingRequestId)} onClick={() => updateRequest(request.id, "CLAIM")}>{busy ? tr("Saving…") : tr("Claim")}</Button>
                  )}
                  {request.stage === "CLAIMED" && (
                    <>
                      {!progress?.issuedUnits && <Button size="sm" variant="outline" disabled={Boolean(updatingRequestId)} onClick={() => updateRequest(request.id, "CANCEL")}>{tr("Unclaim")}</Button>}
                      {(progress?.remainingUnits == null || progress.remainingUnits === 0) && (
                        <Button size="sm" variant="outline" disabled={Boolean(updatingRequestId)} onClick={() => updateRequest(request.id, "FULFILL")}>{tr("Mark fulfilled")}</Button>
                      )}
                      {progress?.remainingUnits !== 0 && <Button size="sm" onClick={() => openIssueForRequest(request.id)}>{tr("Issue blood")}</Button>}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
