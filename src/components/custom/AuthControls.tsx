"use client";

import type { ComponentProps, FormEvent, ReactNode } from "react";
import { useState } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePublicText } from "@/lib/public-page-text";
import { cn } from "@/lib/utils";

type FieldProps = Omit<ComponentProps<typeof Input>, "id"> & { id: string; label: string };

function FieldFrame({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id} className="block leading-snug text-slate-800">{label}</Label>
      {children}
    </div>
  );
}

export function AuthInput({ id, label, className, ...props }: FieldProps) {
  return (
    <FieldFrame id={id} label={label}>
      <Input id={id} className={cn("h-11 rounded-lg bg-white", className)} {...props} />
    </FieldFrame>
  );
}

export function AuthPassword({ id, label, className, ...props }: Omit<FieldProps, "type">) {
  const [visible, setVisible] = useState(false);
  const text = usePublicText();
  return (
    <FieldFrame id={id} label={label}>
      <div className="relative">
        <Input id={id} type={visible ? "text" : "password"}
          className={cn("h-11 rounded-lg bg-white pr-12", className)} {...props} />
        <button type="button" onClick={() => setVisible((current) => !current)}
          aria-label={text(visible ? "Hide password" : "Show password")} aria-controls={id}
          className="absolute inset-y-1 right-1 flex w-10 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:ring-2 focus-visible:ring-primary">
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </FieldFrame>
  );
}

export function AuthMessage({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "success" }) {
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div role={tone === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2 rounded-lg border p-2.5 text-sm font-medium leading-relaxed", tone === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900")}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

export function AuthSubmit({ busy, label, busyLabel }: { busy: boolean; label: string; busyLabel: string }) {
  const Icon = busy ? Loader2 : ArrowRight;
  return (
    <Button type="submit" disabled={busy} className="h-auto min-h-11 w-full gap-2 whitespace-normal rounded-lg py-2.5 text-center font-semibold">
      {busy ? busyLabel : label}
      <Icon className={cn("h-4 w-4 shrink-0", busy && "animate-spin")} aria-hidden="true" />
    </Button>
  );
}

export const authEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function authFieldValue(event: FormEvent<HTMLFormElement>, name: string) {
  return String(new FormData(event.currentTarget).get(name) ?? "");
}
