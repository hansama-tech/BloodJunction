"use client";
import { usePublicText } from "@/lib/public-page-text";

import { useEffect, useState } from "react";
import axios from "axios";
import { format } from "date-fns";
import { AdminRecord, AdminRecordField, AdminRecordStatus } from "./AdminRecord";

interface Contact {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export default function ManageContact() {
  const uiText = usePublicText();
  const [messages, setMessages] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    axios.get<{ contactData: Contact[] }>("/api/contact", { signal: controller.signal })
      .then(({ data }) => setMessages(data.contactData))
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load support messages.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <AdminRecordStatus loading={loading} error={error} empty={uiText("No support messages.")}>
      {messages.length > 0 && (
        <ul className="bj-surface divide-y divide-slate-200">
          {messages.map((message) => (
            <AdminRecord key={message.id} title={message.subject} summary={message.name} description={format(new Date(message.createdAt), "dd MMM yyyy")}>
              <AdminRecordField label={uiText("From")} wide>
                {message.name} · <a className="text-primary hover:underline" href={"mailto:" + message.email}>{message.email}</a>
              </AdminRecordField>
              <AdminRecordField label={uiText("Message")} wide>{message.message}</AdminRecordField>
            </AdminRecord>
          ))}
        </ul>
      )}
    </AdminRecordStatus>
  );
}
