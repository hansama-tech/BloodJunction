import TranslatedText from "@/components/custom/TranslatedText";
import { usePublicText } from "@/lib/public-page-text";
import { useEffect, useState } from "react";
import { Building2, Phone } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { phoneLink } from "@/lib/public-directory";
import ShareRequestDialog from "./ShareRequestDialog";

export type PublicRequest = {
  id: string; patientName: string; bloodGroup: string; bloodQuantity: string; city: string;
  district: string; hospitalAddress: string; needDate: string; mobileNo: string; priorityType: string;
};

export default function GlobalRequestDialog({ requestId, onClose }: { requestId: string | null; onClose: () => void }) {
  const uiText = usePublicText();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ id: string; data?: PublicRequest; error?: string; retry?: boolean } | null>(null);

  useEffect(() => {
    if (!requestId) { setResult(null); return; }
    const controller = new AbortController();
    fetch("/api/requestblood?id=" + encodeURIComponent(requestId), { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (controller.signal.aborted) return;
        if (response.status === 404) {
          setResult({ id: requestId, error: "This blood request is no longer open." });
          return;
        }
        const json = await response.json();
        if (!response.ok || !json.success || !json.bloodRequestData?.[0]) throw new Error();
        if (!controller.signal.aborted) setResult({ id: requestId, data: json.bloodRequestData[0] });
      }).catch(() => {
        if (!controller.signal.aborted) setResult({ id: requestId, error: "Could not load this blood request.", retry: true });
      });
    return () => controller.abort();
  }, [requestId, attempt]);

  const active = result?.id === requestId ? result : null;
  const request = active?.data;
  const phone = phoneLink(request?.mobileNo);
  return (
    <Dialog open={Boolean(requestId)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] overflow-y-auto rounded-xl sm:max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle>{request ? request.patientName : uiText("Blood request")}</DialogTitle>
          <DialogDescription>{request ? [uiText(request.priorityType), request.bloodGroup, request.bloodQuantity].filter(Boolean).join(" · ") : uiText("View the request and contact details.")}</DialogDescription>
        </DialogHeader>
        {!active && <p role="status" className="text-sm text-slate-600"><TranslatedText text={"Loading request…"} /></p>}
        {active?.error && <div role="alert" className="space-y-2 text-sm text-slate-600">
          <p>{uiText(active.error)}</p>
          {active.retry && <Button variant="outline" size="sm" onClick={() => { setResult(null); setAttempt((value) => value + 1); }}><TranslatedText text={"Try again"} /></Button>}
        </div>}
        {request && <div className="space-y-3">
          <div className="flex items-start gap-2 text-sm"><Building2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><div><p className="font-semibold text-slate-900">{request.hospitalAddress}</p><p className="text-slate-600">{[request.city, request.district].filter(Boolean).join(", ")}</p></div></div>
          {request.needDate && <p className="text-sm text-slate-600">{uiText("Needed by {0}", [request.needDate])}</p>}
          <div className="flex flex-wrap gap-2">
            {phone && <Button asChild size="sm"><a href={phone}><Phone className="mr-1.5 h-4 w-4" aria-hidden="true" /><TranslatedText text={"Call contact"} /></a></Button>}
            <ShareRequestDialog request={request} />
          </div>
        </div>}
      </DialogContent>
    </Dialog>
  );
}
