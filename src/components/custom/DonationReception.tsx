"use client";
import { usePublicText } from "@/lib/public-page-text";

import { useState } from "react";
import Link from "next/link";
import { Label } from "@/components/ui/label";
import compatibility from "../apis/bloodDonationReception";

export default function DonationReception() {
  const uiText = usePublicText();
  const [group, setGroup] = useState("");
  const selected = compatibility.find((row) => row.bloodgroup === group);

  return <section className="p-4 sm:p-5" aria-labelledby="red-cell-title">
    <h2 id="red-cell-title" className="text-xl font-semibold text-slate-950">{uiText("Red blood cell compatibility")}</h2>
    <p className="mt-1 text-sm text-slate-600">{uiText("This reference shows ABO and Rh groups for red blood cells. Your hospital confirms compatibility through testing.")}</p>
    <div className="mt-3 max-w-xs space-y-1.5">
      <Label htmlFor="red-cell-group">{uiText("Blood group")}</Label>
      <select id="red-cell-group" value={group} onChange={(event) => setGroup(event.target.value)} className="h-10 w-full rounded-md border border-input bg-white px-2 text-sm">
        <option value="">{uiText("Choose a group")}</option>
        {compatibility.map(({ bloodgroup }) => <option key={bloodgroup}>{bloodgroup}</option>)}
      </select>
    </div>
    {selected && <dl aria-live="polite" className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
      <div className="rounded-lg bg-slate-50 p-3"><dt className="font-semibold">{uiText("Potential recipient groups")}</dt><dd className="mt-1">{selected.donate.join(", ")}</dd></div>
      <div className="rounded-lg bg-slate-50 p-3"><dt className="font-semibold">{uiText("Potential donor groups")}</dt><dd className="mt-1">{selected.receive.join(", ")}</dd></div>
    </dl>}
    <Link href="https://professionaleducation.blood.ca/en/transfusion/publications/blood-basics" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">{uiText("Canadian Blood Services compatibility reference")}</Link>
  </section>;
}
