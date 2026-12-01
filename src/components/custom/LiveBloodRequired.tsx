"use client";
import { usePublicText } from "@/lib/public-page-text";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { usePublicFeed } from "@/lib/use-public-feed";
import GlobalRequestDialog, { type PublicRequest } from "./GlobalRequestDialog";

export default function LiveBloodRequired() {
  const uiText = usePublicText();
  const url = useSearchParams();
  const linkedId = url.get("requestId");
  const [active, setActive] = useState<string | null>(null);
  const { data, loading, error, retry } = usePublicFeed<PublicRequest>("/api/requestblood", "bloodRequestData", 20000);
  useEffect(() => setActive(linkedId), [linkedId]);

  return <div className="space-y-2">
    {loading && <p role="status" className="p-2 text-sm text-slate-600">{uiText("Loading blood requests…")}</p>}
    {error && <div role="alert" className="space-y-2 p-2 text-sm text-slate-600">
      <p>{uiText("Could not refresh blood requests.")}</p><Button size="sm" variant="outline" onClick={retry}>{uiText("Try again")}</Button>
    </div>}
    {!loading && !error && !data.length && <p className="p-2 text-sm text-slate-600">{uiText("There are no open blood requests.")}</p>}
    {data.length > 0 && <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((request) => <button type="button" key={request.id} onClick={() => setActive(request.id)} className="flex w-full items-start gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-left hover:border-sky-300 hover:bg-sky-50">
        <span className="shrink-0 rounded bg-sky-50 px-2 py-1 text-sm font-semibold text-sky-800">{request.bloodGroup}</span>
        <span className="min-w-0">
          <span className="block break-words font-semibold text-slate-950">{request.patientName}</span>
          <span className="block break-words text-xs text-slate-600">{request.city} · {request.bloodQuantity}{request.priorityType === "Urgent" ? " · " + uiText("Urgent") : ""}</span>
        </span>
      </button>)}
    </div>}
    <Button asChild size="sm" variant="link" className="px-2"><Link href="/request-blood">{uiText("Request blood")}</Link></Button>
    <GlobalRequestDialog requestId={active} onClose={() => setActive(null)} />
  </div>;
}
