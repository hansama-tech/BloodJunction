import TranslatedText from "@/components/custom/TranslatedText";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[55vh] items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="bj-title"><TranslatedText text={"Page not found"} /></h1>
        <p className="mt-2 text-sm text-slate-600"><TranslatedText text={"This page may have moved or is no longer available."} /></p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild><Link href="/"><TranslatedText text={"Go to homepage"} /></Link></Button>
          <Button asChild variant="outline"><Link href="/find-blood"><TranslatedText text={"Find a donor"} /></Link></Button>
        </div>
      </div>
    </main>
  );
}
