"use client";
import { usePublicText } from "@/lib/public-page-text";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { usePublicFeed } from "@/lib/use-public-feed";
import type { DirectoryDonor } from "./BloodDoner";

export default function LiveDonar() {
  const uiText = usePublicText();
  const { data, loading, error, retry } = usePublicFeed<DirectoryDonor>("/api/doner/livedonar", "data", 20000);
  return <div className="space-y-2">
    {loading && <p role="status" className="p-2 text-sm text-slate-600">{uiText("Loading donors…")}</p>}
    {error && <div role="alert" className="space-y-2 p-2 text-sm text-slate-600"><p>{uiText("Could not refresh the donor list.")}</p><Button size="sm" variant="outline" onClick={retry}>{uiText("Try again")}</Button></div>}
    {!loading && !error && !data.length && <p className="p-2 text-sm text-slate-600">{uiText("No available donors are listed.")}</p>}
    {data.length > 0 && <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((donor) => <Link key={donor.id} href={"/find-blood/" + donor.id} className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white p-2.5 hover:border-rose-300 hover:bg-rose-50">
        <span className="shrink-0 rounded bg-rose-50 px-2 py-1 text-sm font-semibold text-rose-800">{donor.bloodGroup}</span>
        <span className="min-w-0"><span className="block break-words font-semibold text-slate-950">{donor.fullName}</span><span className="block break-words text-xs text-slate-600">{[donor.city, donor.district].filter(Boolean).join(", ")}</span></span>
      </Link>)}
    </div>}
    <Button asChild size="sm" variant="link" className="px-2"><Link href="/find-blood">{uiText("Search donors by location")}</Link></Button>
  </div>;
}
