"use client";
import { usePublicText } from "@/lib/public-page-text";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function AdminRecordStatus({ loading, error, empty, children }: {
  loading: boolean;
  error?: string;
  empty: string;
  children: ReactNode;
}) {
  const uiText = usePublicText();
  if (loading || error) {
    return <p className="bj-empty" role="status">{uiText(error || "Loading records…")}</p>;
  }
  return children || <p className="bj-empty">{uiText(empty)}</p>;
}

export function AdminRecord({ title, summary, description, children, actions }: {
  title: string;
  summary: string;
  description: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const uiText = usePublicText();
  return (
    <li className="flex items-start justify-between gap-3 px-3 py-2.5">
      <div className="min-w-0">
        <h3 className="break-words text-sm font-semibold text-slate-950">{title}</h3>
        <p className="mt-0.5 break-words text-sm text-slate-600">{summary}</p>
      </div>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="shrink-0" aria-label={uiText("View {0}", [title])}>{uiText("View")}</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <dl className="grid min-w-0 grid-cols-1 gap-x-4 gap-y-3 break-words text-sm sm:grid-cols-2">{children}</dl>
          {actions && <DialogFooter>{actions}</DialogFooter>}
        </DialogContent>
      </Dialog>
    </li>
  );
}

export function AdminRecordField({ label, children, wide }: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const uiText = usePublicText();
  return (
    <div className={wide ? "min-w-0 sm:col-span-2" : "min-w-0"}>
      <dt className="text-xs font-medium text-slate-600">{uiText(label)}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap text-slate-950">{children}</dd>
    </div>
  );
}
