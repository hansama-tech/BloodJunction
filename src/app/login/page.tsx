import { Suspense } from "react";
import TranslatedText from "@/components/custom/TranslatedText";
import AuthEntry from "./AuthEntry";

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-start justify-center px-3 py-5 sm:px-6 sm:py-8 md:items-center">
      <Suspense fallback={<p role="status" className="text-sm text-slate-600"><TranslatedText text="Loading…" /></p>}>
        <AuthEntry />
      </Suspense>
    </main>
  );
}
