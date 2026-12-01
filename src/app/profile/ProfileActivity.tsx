import TranslatedText, { TranslatedDate } from "@/components/custom/TranslatedText";
import Link from "next/link";
import { ArrowUpRight, FolderOpen, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";
import type { ProfileBank, ProfilePost } from "./profile-types";

export function ProfileEmpty({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
      <FolderOpen aria-hidden="true" className="mx-auto mb-2 h-5 w-5 text-slate-500" />
      <p className="font-semibold text-slate-900"><TranslatedText text={title} /></p>
      <p className="mt-1 text-sm text-slate-600"><TranslatedText text={description} /></p>
    </div>
  );
}

const statusStyles: Record<string, string> = {
  APPROVED: "bg-emerald-50 text-emerald-800",
  FULFILLED: "bg-emerald-50 text-emerald-800",
  AVAILABLE: "bg-emerald-50 text-emerald-800",
  PENDING: "bg-amber-50 text-amber-800",
  CLAIMED: "bg-sky-50 text-sky-800",
  REJECTED: "bg-rose-50 text-rose-800",
};

export function ProfileStatus({ status, label }: { status: string; label?: string }) {
  const key = status?.toUpperCase() || "PENDING";
  return <span className={`inline-flex w-fit rounded-md px-2 py-1 text-xs font-semibold ${statusStyles[key] ?? "bg-slate-100 text-slate-700"}`}>
    <TranslatedText text={label || key.charAt(0) + key.slice(1).toLowerCase()} />
  </span>;
}

const postSections = {
  events: { heading: "Your events", newLabel: "Submit event", add: "/add-event", publicPath: "/event", empty: "You haven’t submitted any events." },
  news: { heading: "Your news", newLabel: "Submit news", add: "/add-news", publicPath: "/news", empty: "You haven’t submitted any news." },
  blogs: { heading: "Your blogs", newLabel: "Submit blog", add: "/add-blog", publicPath: "/blogs", empty: "You haven’t submitted any blogs." },
} as const;

export function ProfileSubmissions({ kind, posts }: { kind: keyof typeof postSections; posts: ProfilePost[] }) {
  const section = postSections[kind];
  return (
    <section aria-labelledby="profile-section">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="profile-section" className="text-lg font-semibold text-slate-950"><TranslatedText text={section.heading} /></h2>
        <Button asChild size="sm" variant="outline"><Link href={section.add + "?from=profile"}><Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /><TranslatedText text={section.newLabel} /></Link></Button>
      </div>
      {posts.length === 0 ? <ProfileEmpty title="No submissions yet" description={section.empty} /> : (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
          {posts.map((post) => (
            <li key={post.id} className="flex flex-wrap items-center justify-between gap-3 p-3 sm:px-4">
              <div className="min-w-0">
                <h3 className="break-words font-medium text-slate-900">{post.title}</h3>
                <p className="mt-0.5 text-sm text-slate-600"><TranslatedText text={"Submitted"} /> <TranslatedDate value={post.createdAt} /></p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <ProfileStatus status={post.status} />
                {post.status?.toUpperCase() === "APPROVED" && <Link className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline" href={`${section.publicPath}/${post.id}`}><TranslatedText text={"View"} /> <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ProfileBanks({ banks, canAccessBankPanel }: { banks: ProfileBank[]; canAccessBankPanel: boolean }) {
  return (
    <section aria-labelledby="profile-section">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="profile-section" className="text-lg font-semibold text-slate-950"><TranslatedText text={"Your blood banks"} /></h2>
        <div className="flex flex-wrap gap-2">
          {canAccessBankPanel && <Button asChild size="sm"><Link href="/bloodbank-panel"><TranslatedText text={"Open blood bank panel"} /></Link></Button>}
          <Button asChild size="sm" variant="outline"><Link href="/add-bloodbank?from=profile"><Plus className="mr-1.5 h-4 w-4" aria-hidden="true" /><TranslatedText text={"Register blood bank"} /></Link></Button>
        </div>
      </div>
      {banks.length === 0 ? <ProfileEmpty title="No registrations yet" description="Applications you submit will appear here with their review status." /> : (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
          {banks.map((bank) => (
            <li key={bank.id} className="flex flex-wrap items-center justify-between gap-3 p-3 sm:px-4">
              <div className="min-w-0">
                <h3 className="break-words font-medium text-slate-900">{bank.organization}</h3>
                <p className="mt-0.5 text-sm text-slate-600">{[bank.city, bank.district, bank.state].filter(Boolean).join(", ") || <TranslatedDate value={bank.createdAt} />}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <ProfileStatus status={bank.status} label={bank.status?.toUpperCase() === "PENDING" ? "Pending review" : undefined} />
                {bank.status?.toUpperCase() === "APPROVED" && <Link className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline" href={bloodBankPublicPath(bank)}><TranslatedText text={"Public profile"} /> <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
