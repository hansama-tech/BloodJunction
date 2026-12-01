import { usePublicText } from "@/lib/public-page-text";
import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { phoneLink } from "@/lib/public-directory";

export type DirectoryDonor = {
  id: string;
  fullName: string;
  bloodGroup: string;
  mobileNo: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  distance?: number;
};

export default function BloodDoner({ filterData, bloodGroup }: { filterData: DirectoryDonor[]; bloodGroup?: string | null }) {
  const tr = usePublicText();
  if (!filterData.length) {
    return <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center">
      <h2 className="font-semibold text-slate-950">{bloodGroup ? tr("No available {0} donors found", [bloodGroup]) : tr("No available donors found")}</h2>
      <p className="mt-1 text-sm text-slate-600">{tr("Try another area or expand the distance.")}</p>
    </div>;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {filterData.map((donor) => {
        const phone = phoneLink(donor.mobileNo);
        const area = Array.from(new Set([donor.city, donor.district, donor.state].filter(Boolean))).join(", ");
        return <li key={donor.id} className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="break-words font-semibold text-slate-950"><Link href={"/find-blood/" + donor.id} className="hover:text-primary hover:underline">{donor.fullName}</Link></h2>
              {area && <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{area}</p>}
              {donor.distance !== undefined && <p className="mt-1 text-sm text-slate-600">{tr("Within about {0} km", [donor.distance])}</p>}
            </div>
            <span className="shrink-0 rounded-md bg-rose-50 px-2 py-1 text-sm font-semibold text-rose-800">{donor.bloodGroup}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {phone && <Button asChild size="sm"><a href={phone}><Phone className="mr-1.5 h-4 w-4" aria-hidden="true" />{tr("Call donor")}</a></Button>}
            <Button asChild size="sm" variant="outline"><Link href={"/find-blood/" + donor.id}>{tr("Donor details")} <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" /></Link></Button>
          </div>
        </li>;
      })}
    </ul>
  );
}
