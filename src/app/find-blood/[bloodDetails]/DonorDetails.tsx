"use client";

import Link from "next/link";
import { ArrowLeft, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { phoneLink, whatsAppShare } from "@/lib/public-directory";
import { usePublicText } from "@/lib/public-page-text";

type Donor = { id: string; fullName: string; bloodGroup: string; mobileNo: string; city: string; district: string; state: string };

export default function DonorDetails({ donor, origin }: { donor: Donor; origin: string }) {
  const { id } = donor;
  const tr = usePublicText();
  const phone = phoneLink(donor.mobileNo);
  const area = Array.from(new Set([donor.city, donor.district, donor.state].filter(Boolean))).join(", ");
  const groupSearch = "/find-blood?bloodGroup=" + encodeURIComponent(donor.bloodGroup);

  return (
    <main className="bj-page">
      <div className="bj-container-narrow">
        <Link className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline" href={groupSearch}><ArrowLeft className="h-4 w-4" aria-hidden="true" />{tr("Back to donor search")}</Link>
        <article className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h1 className="bj-title">{donor.fullName}</h1>
            <span className="rounded-md bg-rose-50 px-2 py-1 font-semibold text-rose-800">{donor.bloodGroup}</span>
          </div>
          {area && <p className="mt-2 flex gap-2 text-sm text-slate-600"><MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />{area}</p>}
          <p className="mt-3 text-sm text-slate-600">{tr("Contact the donor to confirm availability.")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {phone && <Button asChild><a href={phone}><Phone className="mr-1.5 h-4 w-4" aria-hidden="true" />{tr("Call donor")}</a></Button>}
            <Button asChild variant="outline"><a href={whatsAppShare(origin.replace(/\/$/, "") + "/find-blood/" + id)} target="_blank" rel="noopener noreferrer">{tr("Share on WhatsApp")}</a></Button>
          </div>
        </article>
        <Button asChild variant="link" className="mt-3 px-0"><Link href={groupSearch}>{tr("Find other {0} donors", [donor.bloodGroup])}</Link></Button>
      </div>
    </main>
  );
}
