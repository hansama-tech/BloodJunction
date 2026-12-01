"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";
import { STOCK_KEY_BY_GROUP } from "@/lib/bloodbank-inventory";
import { phoneLink } from "@/lib/public-directory";
import { useLanguage } from "@/context/LanguageContext";
import { usePublicText } from "@/lib/public-page-text";

export type DirectoryBank = {
  id: string; slug?: string | null; organization: string; address: string; city: string; district: string; state: string;
  mobileNo?: string | null; serviceTime?: string | null; lastStockUpdate?: string | null; stockCheckedAt?: string | null;
  latitude: number | null; longitude: number | null; inventoryMode: "UNITS" | "MANUAL";
  effectiveStock: Record<string, number>; distance?: number;
};

export function BankStockSummary({ bank }: { bank: Pick<DirectoryBank, "inventoryMode" | "effectiveStock" | "lastStockUpdate" | "stockCheckedAt"> }) {
  const { language } = useLanguage();
  const tr = usePublicText();
  const tracked = bank.inventoryMode === "UNITS";
  const timestamp = tracked ? bank.stockCheckedAt : bank.lastStockUpdate;
  const date = timestamp ? new Date(timestamp) : null;
  return <div className="my-3 rounded-lg border border-slate-100 bg-slate-50 p-2.5">
    <div className="flex flex-wrap justify-between gap-1 text-xs text-slate-600">
      <h3 className="font-semibold text-slate-800">{tr(tracked ? "Available units" : "Reported stock")}</h3>
      {date && Number.isFinite(date.getTime()) && <time dateTime={date.toISOString()}>
        {tr(tracked ? "Stock checked {0}" : "Stock updated {0}", [
          new Intl.DateTimeFormat(`${language}-IN`, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(date),
        ])}
      </time>}
    </div>
    <dl className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
      {Object.entries(STOCK_KEY_BY_GROUP).map(([group, key]) => <div key={key} className="rounded bg-white p-1 text-center">
        <dt className="text-xs font-semibold text-slate-600">{group}</dt><dd className="text-sm font-semibold text-slate-950">{bank.effectiveStock[key] ?? 0}</dd>
      </div>)}
    </dl>
  </div>;
}

export default function AllBloodBank({ filterData }: { filterData: DirectoryBank[] }) {
  const tr = usePublicText();
  if (!filterData.length) return <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center">
    <h2 className="font-semibold text-slate-950">{tr("No blood banks found")}</h2>
    <p className="mt-1 text-sm text-slate-600">{tr("Try another area or clear the blood group filter.")}</p>
  </div>;

  return <ul className="grid gap-3 lg:grid-cols-2">
    {filterData.map((bank) => {
      const phone = phoneLink(bank.mobileNo);
      return <li key={bank.id} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="min-w-0 break-words text-lg font-semibold text-slate-950"><Link href={bloodBankPublicPath(bank)} className="hover:text-primary hover:underline">{bank.organization}</Link></h2>
          {bank.distance !== undefined && <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{tr("{0} km away", [Math.round(bank.distance * 10) / 10])}</span>}
        </div>
        <p className="mt-1 flex items-start gap-1.5 break-words text-sm text-slate-600"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{Array.from(new Set([bank.address, bank.city, bank.district, bank.state].filter(Boolean))).join(", ")}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600"><Clock className="h-4 w-4" aria-hidden="true" />{bank.serviceTime || tr("Hours not listed")}</p>
        <BankStockSummary bank={bank} />
        <div className="flex flex-wrap gap-2">
          {phone && <Button asChild size="sm"><a href={phone}><Phone className="mr-1.5 h-4 w-4" aria-hidden="true" />{tr("Call bank")}</a></Button>}
          <Button asChild size="sm" variant="outline"><Link href={bloodBankPublicPath(bank)}>{tr("Bank details")} <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" /></Link></Button>
        </div>
      </li>;
    })}
  </ul>;
}
