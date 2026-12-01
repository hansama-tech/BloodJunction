import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";

export default function AuthRecoveryCard({ title, backLabel, backHref, description, children }: {
  title: string; backLabel: string; backHref: string; description?: string; children: ReactNode;
}) {
  return (
    <main className="flex flex-1 items-start justify-center px-3 py-5 sm:px-6 sm:py-8 md:items-center">
      <section className="w-full max-w-[460px] space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_60px_-35px_rgba(15,23,42,0.35)] sm:p-6" aria-labelledby="recovery-title">
        <Link href={backHref} className="inline-flex min-h-8 items-center gap-1.5 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary">
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />{backLabel}
        </Link>
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-rose-100 bg-rose-50 text-primary">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 id="recovery-title" className="bj-title">{title}</h1>
            {description && <p className="bj-description">{description}</p>}
          </div>
        </div>
        {children}
      </section>
    </main>
  );
}
