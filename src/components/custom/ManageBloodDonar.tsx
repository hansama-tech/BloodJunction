"use client";
import { usePublicText } from "@/lib/public-page-text";

import { useEffect, useState } from "react";
import axios from "axios";
import { format } from "date-fns";
import { AdminRecord, AdminRecordField, AdminRecordStatus } from "./AdminRecord";

interface Donor {
  id: string;
  fullName: string;
  bloodGroup: string;
  mobileNo: string;
  email?: string;
  gender: string;
  village: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  birthDate: string;
  weight: string;
  lastDonationDate?: string;
  createdAt: string;
}

export default function ManageBloodDonar() {
  const uiText = usePublicText();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    axios.get<{ data: Donor[] }>("/api/doner", { signal: controller.signal })
      .then(({ data }) => setDonors(data.data))
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load registered donors.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <AdminRecordStatus loading={loading} error={error} empty={uiText("No registered donors.")}>
      {donors.length > 0 && (
        <ul className="bj-surface divide-y divide-slate-200">
          {donors.map((donor) => (
            <AdminRecord key={donor.id} title={donor.fullName} summary={[donor.bloodGroup, donor.city].filter(Boolean).join(" · ")} description={uiText("Registered {0}", [format(new Date(donor.createdAt), "dd MMM yyyy")])}>
              <AdminRecordField label={uiText("Blood group")}>{donor.bloodGroup}</AdminRecordField>
              <AdminRecordField label={uiText("Gender")}>{donor.gender ? uiText(donor.gender) : "—"}</AdminRecordField>
              <AdminRecordField label={uiText("Birth date")}>{donor.birthDate}</AdminRecordField>
              <AdminRecordField label={uiText("Weight")}>{donor.weight ? donor.weight + " kg" : "—"}</AdminRecordField>
              <AdminRecordField label={uiText("Phone")}><a className="text-primary hover:underline" href={"tel:" + donor.mobileNo}>{donor.mobileNo}</a></AdminRecordField>
              {donor.email && <AdminRecordField label={uiText("Email")}><a className="text-primary hover:underline" href={"mailto:" + donor.email}>{donor.email}</a></AdminRecordField>}
              <AdminRecordField label={uiText("Location")} wide>{[donor.village, donor.city, donor.district, donor.state, donor.pincode].filter(Boolean).join(", ")}</AdminRecordField>
              {donor.lastDonationDate && <AdminRecordField label={uiText("Last donation")}>{donor.lastDonationDate}</AdminRecordField>}
            </AdminRecord>
          ))}
        </ul>
      )}
    </AdminRecordStatus>
  );
}
