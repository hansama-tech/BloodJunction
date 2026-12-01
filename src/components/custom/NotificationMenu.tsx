"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { bearerAuthHeaders, safeNextPath } from "@/lib/client-auth";
import { usePublicDate, usePublicText } from "@/lib/public-page-text";
import GlobalRequestDialog from "./GlobalRequestDialog";

type Notification = { id: string; title: string; message: string; createdAt: string; isRead: boolean; link?: string };

const templates: [RegExp, string][] = [
  [/^🆘 (.+) blood needed$/, "🆘 {0} blood needed"],
  [/^Your request for (.+) blood in (.+) has been published\.$/, "Your request for {0} blood in {1} has been published."],
  [/^A patient in (.+) needs (.+) blood\. Can you help\?$/, "A patient in {0} needs {1} blood. Can you help?"],
  [/^(.+) is pending admin approval\. We will email you when it is approved\.$/, "{0} is pending admin approval. We will email you when it is approved."],
  [/^(.+) was approved\.$/, "{0} was approved."],
  [/^(.+) was rejected\.$/, "{0} was rejected."],
  [/^(.+) was returned to review\.$/, "{0} was returned to review."],
];

export default function NotificationMenu({ enabled }: { enabled: boolean }) {
  const text = usePublicText();
  const dateText = usePublicDate();
  const router = useRouter();
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const unreadCount = items.filter((item) => !item.isRead).length;

  useEffect(() => {
    if (!enabled) {
      setItems([]);
      return;
    }
    const controller = new AbortController();
    async function load() {
      const headers = bearerAuthHeaders();
      if (!headers) return;
      try {
        const { data } = await axios.get<{ notifications: Notification[] }>("/api/notifications", {
          headers,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setItems(data.notifications ?? []);
      } catch {
        // A polling failure leaves the most recent list visible.
      }
    }
    void load();
    const interval = setInterval(load, 30000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [enabled]);

  function translate(value: string) {
    for (const [pattern, template] of templates) {
      const match = value.match(pattern);
      if (match) return text(template, match.slice(1));
    }
    return text(value);
  }

  async function select(item: Notification) {
    const headers = bearerAuthHeaders();
    if (!headers) return;
    try {
      await axios.post("/api/notifications/mark-read", { notificationId: item.id }, { headers });
      setItems((previous) => previous.map((entry) => entry.id === item.id ? { ...entry, isRead: true } : entry));
    } catch {
      // The linked page is still available when marking the alert fails.
    }
    const path = safeNextPath(item.link);
    if (!path) return;
    setOpen(false);
    const [pathname, query] = path.split("?");
    const linkedRequest = pathname === "/" ? new URLSearchParams(query).get("requestId") : null;
    if (linkedRequest) setRequestId(linkedRequest);
    else router.push(path);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-md text-slate-700" aria-label={unreadCount ? text("Notifications") + ", " + text("{0} new", [unreadCount]) : text("Notifications")}>
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 && <span aria-hidden="true" className="absolute right-2 top-2 h-2 w-2 rounded-full border border-white bg-primary" />}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md gap-0 overflow-hidden p-0" aria-describedby={undefined}>
          <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 pr-12">
            <DialogTitle className="text-base">{text("Notifications")}</DialogTitle>
            {unreadCount > 0 && <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-primary">{text("{0} new", [unreadCount])}</span>}
          </div>
          {items.length ? (
            <ul className="max-h-[65dvh] divide-y divide-slate-100 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => void select(item)} className={`block w-full px-4 py-3 text-left text-sm hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${item.isRead ? "" : "bg-rose-50/60"}`}>
                    <span className="block font-semibold text-slate-950">{translate(item.title)}</span>
                    <span className="mt-0.5 block break-words text-slate-600">{translate(item.message)}</span>
                    <span className="mt-1 block text-xs text-slate-500">{dateText(item.createdAt, { dateStyle: "medium", timeStyle: "short" })}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-4 text-sm text-slate-600">{text("No new notifications")}</p>
          )}
        </DialogContent>
      </Dialog>
      {requestId && <GlobalRequestDialog requestId={requestId} onClose={() => setRequestId(null)} />}
    </>
  );
}
