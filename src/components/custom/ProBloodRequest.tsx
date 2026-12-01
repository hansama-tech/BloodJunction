"use client";
import { usePublicDate, usePublicText } from "@/lib/public-page-text";

import TranslatedText from "@/components/custom/TranslatedText";
import { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { ProfileEmpty, ProfileStatus } from "@/app/profile/ProfileActivity";
import type { ProfileRequest } from "@/app/profile/profile-types";
import { bearerAuthHeaders } from "@/lib/client-auth";
import ShareRequestDialog from "./ShareRequestDialog";

type CloseStatus = "APPROVED" | "REJECTED";
type RequestChange = Pick<ProfileRequest, "id" | "status" | "stage">;
export default function ProBloodRequest({ requests, onUpdate, onRefresh, onSessionExpired }: {
  requests: ProfileRequest[];
  onUpdate: (updated: RequestChange) => void;
  onRefresh: () => void;
  onSessionExpired: () => void;
}) {
  const uiText = usePublicText();
  const dateText = usePublicDate();
  const [action, setAction] = useState<{ request: ProfileRequest; status: CloseStatus } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function closeRequest() {
    if (!action || saving) return;
    const headers = bearerAuthHeaders();
    if (!headers) return onSessionExpired();
    setSaving(true);
    setError("");
    try {
      const { data } = await axios.patch<{ updatedRequest: RequestChange }>(
        "/api/bloodrequest/" + action.request.id, { status: action.status }, { headers },
      );
      onUpdate(data.updatedRequest);
      toast({ title: action.status === "APPROVED" ? "Request marked fulfilled" : "Request cancelled" });
      setAction(null);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) return onSessionExpired();
      setError(axios.isAxiosError(error) && typeof error.response?.data?.message === "string"
        ? error.response.data.message : "Could not update the request. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function confirm(request: ProfileRequest, status: CloseStatus) {
    setError("");
    setAction({ request, status });
  }

  return (
    <section aria-labelledby="profile-section">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="profile-section" className="text-lg font-semibold text-slate-950"><TranslatedText text={"Your blood requests"} /></h2>
        <Button asChild size="sm" variant="outline"><Link href="/request-blood?from=profile"><Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /><TranslatedText text={"New request"} /></Link></Button>
      </div>
      {requests.length === 0 ? <ProfileEmpty title={uiText("No blood requests yet")} description={uiText("Create a request to find donors and track its progress here.")} /> : (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
          {requests.map((request) => {
            const stage = request.status === "APPROVED" ? "FULFILLED" : request.status === "REJECTED" ? "CANCELLED" : request.stage || "OPEN";
            const progress = request.unitProgress;
            return (
              <li key={request.id} className="space-y-2 p-3 sm:px-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold text-slate-950">{request.patientName}</h3>
                    <p className="break-words text-sm text-slate-600">{[request.hospitalAddress, request.city, request.district].filter(Boolean).join(", ")}</p>
                  </div>
                  <ProfileStatus status={stage} label={stage === "CLAIMED" ? uiText("With blood bank") : undefined} />
                </div>
                <p className="text-sm text-slate-700">
                  <span className="font-semibold text-primary">{request.bloodGroup}</span>
                  {[request.bloodQuantity, request.needDate && uiText("Needed by {0}", [dateText(request.needDate)])].filter(Boolean).map((value) => <span key={value}> · {value}</span>)}
                </p>
                {progress?.issuedUnits > 0 && <p className="text-sm text-slate-700">{progress.issuedUnits} <TranslatedText text={"issued"} />{stage === "CLAIMED" && progress.remainingUnits !== null ? ` · ${progress.remainingUnits} remaining` : ""}</p>}
                {stage === "OPEN" && (
                  <div className="flex flex-wrap gap-2">
                    <ShareRequestDialog request={request} />
                    <Button size="sm" variant="outline" onClick={() => confirm(request, "APPROVED")}><TranslatedText text={"Mark fulfilled"} /></Button>
                    <Button size="sm" variant="ghost" onClick={() => confirm(request, "REJECTED")}><TranslatedText text={"Cancel request"} /></Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Dialog open={action !== null} onOpenChange={(open) => { if (!open && !saving) setAction(null); }}>
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{action?.status === "APPROVED" ? uiText("Mark request fulfilled?") : uiText("Cancel this request?")}</DialogTitle>
            <DialogDescription>
              {action?.status === "APPROVED" ? uiText("Confirm that you have received the blood you needed.") + " " : ""}
              <TranslatedText text={"The request will be closed and removed from public search."} />
            </DialogDescription>
          </DialogHeader>
          {error && <div role="alert" className="space-y-2 text-sm text-rose-700"><p>{uiText(error)}</p><Button size="sm" variant="outline" onClick={() => { setAction(null); onRefresh(); }}><TranslatedText text={"Reload requests"} /></Button></div>}
          <DialogFooter>
            <Button variant="outline" disabled={saving} onClick={() => setAction(null)}><TranslatedText text={"Go back"} /></Button>
            <Button disabled={saving} onClick={closeRequest}>{saving ? uiText("Closing…") : uiText("Confirm")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
