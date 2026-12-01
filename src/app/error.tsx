"use client";
import { usePublicText } from "@/lib/public-page-text";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const uiText = usePublicText();
  return (
    <main className="flex min-h-[55vh] items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6" role="alert">
        <h1 className="bj-title">{uiText("Could not load this page")}</h1>
        <p className="mt-2 text-sm text-slate-600">{uiText("Try again or return to the homepage.")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={reset}>{uiText("Try again")}</Button>
          <Button asChild variant="outline"><Link href="/">{uiText("Go to homepage")}</Link></Button>
        </div>
      </div>
    </main>
  );
}
