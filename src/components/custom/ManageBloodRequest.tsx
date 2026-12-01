"use client";
import { usePublicText } from "@/lib/public-page-text";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { AdminRecord, AdminRecordField, AdminRecordStatus } from "./AdminRecord";

interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: string;
  DoctorName: string;
  bloodQuantity: string;
  hospitalAddress: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  mobileNo: string;
  email?: string;
  needDate: string;
  priorityType: string;
  message?: string;
  createdAt: string;
}

export default function ManageBloodRequest() {
  const uiText = usePublicText();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const loadRequests = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.get<{ bloodRequestData: BloodRequest[] }>("/api/admin/bloodrequest?scope=open", { signal });
      setRequests(data.bloodRequestData);
    } catch (err) {
      if (signal?.aborted) return;
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      setError(status === 401 ? "Admin login required. Open /admin and sign in again." : "Could not load blood requests.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadRequests(controller.signal);
    return () => controller.abort();
  }, [loadRequests]);

  const runAction = async (id: string, action: "FULFILL" | "CANCEL") => {
    setActionId(id);
    try {
      await axios.patch("/api/admin/bloodrequest", { id, action });
      toast({ description: action === "FULFILL" ? "Request marked fulfilled" : "Request cancelled" });
      await loadRequests();
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      toast({
        description: status === 401 ? "Admin login required" : "Update failed",
        variant: "destructive",
      });
    } finally {
      setActionId(null);
    }
  };

  return (
    <AdminRecordStatus loading={loading} error={error} empty={uiText("No open urgent requests.")}>
      {requests.length > 0 && (
        <ul className="bj-surface divide-y divide-slate-200">
          {requests.map((request) => (
            <AdminRecord
              key={request.id}
              title={request.patientName}
              summary={[request.bloodGroup, request.DoctorName, request.city].filter(Boolean).join(" · ")}
              description={uiText("Requested {0}", [format(new Date(request.createdAt), "dd MMM yyyy")])}
              actions={<>
                <Button variant="destructive" disabled={actionId !== null} onClick={() => runAction(request.id, "CANCEL")}>{uiText("Cancel request")}</Button>
                <Button className="bg-emerald-700 text-white hover:bg-emerald-800" disabled={actionId !== null} onClick={() => runAction(request.id, "FULFILL")}>{uiText("Mark fulfilled")}</Button>
              </>}
            >
              <AdminRecordField label={uiText("Blood group")}>{request.bloodGroup}</AdminRecordField>
              <AdminRecordField label={uiText("Quantity")}>{request.bloodQuantity}</AdminRecordField>
              <AdminRecordField label={uiText("Need date")}>{request.needDate}</AdminRecordField>
              <AdminRecordField label={uiText("Priority")}>{uiText(request.priorityType)}</AdminRecordField>
              <AdminRecordField label={uiText("Doctor")}>{request.DoctorName}</AdminRecordField>
              <AdminRecordField label={uiText("Phone")}><a className="text-primary hover:underline" href={"tel:" + request.mobileNo}>{request.mobileNo}</a></AdminRecordField>
              {request.email && <AdminRecordField label={uiText("Email")} wide><a className="text-primary hover:underline" href={"mailto:" + request.email}>{request.email}</a></AdminRecordField>}
              <AdminRecordField label={uiText("Hospital address")} wide>{[request.hospitalAddress, request.city, request.district, request.state, request.pincode].filter(Boolean).join(", ")}</AdminRecordField>
              {request.message && <AdminRecordField label={uiText("Message")} wide>{request.message}</AdminRecordField>}
            </AdminRecord>
          ))}
        </ul>
      )}
    </AdminRecordStatus>
  );
}
