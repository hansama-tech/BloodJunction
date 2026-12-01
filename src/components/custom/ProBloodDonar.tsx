"use client";
import { usePublicDate, usePublicText } from "@/lib/public-page-text";

import TranslatedText from "@/components/custom/TranslatedText";
import { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { Download, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { ProfileEmpty, ProfileStatus } from "@/app/profile/ProfileActivity";
import type { ProfileDonation, ProfileDonor } from "@/app/profile/profile-types";
import { bearerAuthHeaders } from "@/lib/client-auth";

export default function ProBloodDonar({ donors, donations, userId, generatingFor, onDownloadCertificate, onAvailability, onSessionExpired }: {
  donors: ProfileDonor[];
  donations: ProfileDonation[];
  userId: string;
  generatingFor: string | null;
  onDownloadCertificate: (donor: ProfileDonor, donationCount: number) => void;
  onAvailability: (available: boolean) => void;
  onSessionExpired: () => void;
}) {
  const uiText = usePublicText();
  const dateText = usePublicDate();
  const [pending, setPending] = useState(false);
  const allAvailable = donors.every((donor) => donor.isAvailable !== false);
  const donorNames = new Map(donors.map((donor) => [donor.id, donor.fullName]));
  const collectionsByDonor = new Map<string, number>();
  for (const donation of donations) {
    collectionsByDonor.set(donation.donorId, (collectionsByDonor.get(donation.donorId) ?? 0) + 1);
  }

  async function updateAvailability() {
    const headers = bearerAuthHeaders();
    if (!headers) return onSessionExpired();
    setPending(true);
    try {
      const isAvailable = !allAvailable;
      const { data } = await axios.patch("/api/doner/availability", { userId, isAvailable }, { headers });
      if (!data.success || !data.updatedCount) throw new Error("No linked donor registrations.");
      onAvailability(isAvailable);
      toast({ title: isAvailable ? "Availability turned on" : "Availability turned off" });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) return onSessionExpired();
      toast({ title: uiText("Could not update availability"), description: uiText("Try again."), variant: "destructive" });
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="profile-section">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="profile-section" className="text-lg font-semibold text-slate-950"><TranslatedText text={"Your donations"} /></h2>
        <Button asChild size="sm" variant="outline"><Link href="/donate-blood?from=profile"><Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /><TranslatedText text={"Register a donor"} /></Link></Button>
      </div>
      <h3 className="mb-2 font-semibold text-slate-900"><TranslatedText text={"Donor registrations"} /></h3>
      {donors.length === 0 ? <ProfileEmpty title={uiText("No donor profiles yet")} description={uiText("Register as a donor to set your availability.")} /> : (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 sm:px-4">
            <span className="text-sm text-slate-700"><TranslatedText text={"Availability for all linked donor profiles"} /></span>
            <Button size="sm" variant="outline" onClick={updateAvailability} disabled={pending}>{pending ? uiText("Updating…") : allAvailable ? uiText("Pause availability for all") : uiText("Enable availability for all")}</Button>
          </div>
          <ul className="divide-y divide-slate-200">
            {donors.map((donor) => {
              const count = collectionsByDonor.get(donor.id) ?? 0;
              return (
              <li key={donor.id} className="flex flex-wrap items-center justify-between gap-3 p-3 sm:px-4">
                <div className="min-w-0">
                  <p className="break-words font-medium text-slate-950">{donor.fullName} · {donor.bloodGroup}</p>
                  <p className="text-sm text-slate-600">{[donor.city, donor.district, donor.state].filter(Boolean).join(", ")}</p>
                  {donor.lastDonationDate && <p className="text-sm text-slate-600"><TranslatedText text={"Last donation"} /> {dateText(donor.lastDonationDate)}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ProfileStatus status={donor.isAvailable === false ? "UNAVAILABLE" : "AVAILABLE"} />
                  {count > 0 && <Button variant="outline" size="sm" disabled={generatingFor !== null} aria-label={"Download donation certificate for " + donor.fullName} onClick={() => onDownloadCertificate(donor, count)}>
                    <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />{generatingFor === donor.id ? uiText("Preparing PDF…") : uiText("Download certificate")}
                  </Button>}
                </div>
              </li>
              );
            })}
          </ul>
        </div>
      )}
      <h3 className="mb-2 mt-5 font-semibold text-slate-900"><TranslatedText text={"Blood bank collection history"} /></h3>
      {donations.length === 0 ? <ProfileEmpty title={uiText("No collections recorded yet")} description={uiText("Collections appear when blood bank staff link a blood bag to one of your donor registrations.")} /> : (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
          {donations.map((donation) => (
            <li key={donation.id} className="flex flex-wrap justify-between gap-2 p-3 text-sm sm:px-4">
              <div className="min-w-0">
                <p className="break-words font-medium text-slate-950">{donation.bloodBank?.organization || uiText("Blood bank collection")}</p>
                <p className="text-slate-600">{[donorNames.get(donation.donorId), dateText(donation.collectedAt)].filter(Boolean).join(" · ")}</p>
              </div>
              <span className="font-semibold text-primary">{donation.bloodGroup}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
