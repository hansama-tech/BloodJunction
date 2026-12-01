"use client";
import TranslatedText from "@/components/custom/TranslatedText";
import { usePublicDate, usePublicText } from "@/lib/public-page-text";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePublicFeed } from "@/lib/use-public-feed";

type Story = { id: string; title: string; author?: string | null; createdAt: string };

const sections = {
  blogs: { title: "Blood donation blogs", description: "Articles and donor stories from the BloodJunction community.", add: "/add-blog", action: "Submit a blog" },
  news: { title: "Blood donation news", description: "Updates and announcements from the blood donation community.", add: "/add-news", action: "Submit news" },
} as const;

export default function PublicArticleList({ kind }: { kind: keyof typeof sections }) {
  const uiText = usePublicText();
  const dateText = usePublicDate();
  const { title, description, add, action } = sections[kind];
  const { data, loading, error, retry } = usePublicFeed<Story>("/api/" + kind);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const results = data.filter((story) => [story.title, story.author].some((text) => text?.toLowerCase().includes(query)));

  return <main className="bj-page">
    <div className="bj-container">
      <div className="bj-page-heading">
        <div><h1 className="bj-title">{uiText(title)}</h1><p className="mt-1 text-sm text-slate-600">{uiText(description)}</p></div>
        <Button asChild variant="outline"><Link href={add}><Plus className="mr-1 h-4 w-4" aria-hidden="true" />{uiText(action)}</Link></Button>
      </div>
      <div className="mb-3 flex max-w-md items-center gap-2">
        <Search className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <Input type="search" aria-label={uiText("Search by title or author")} placeholder={uiText("Search by title or author")} value={search} onChange={(event) => setSearch(event.target.value)} />
      </div>
      {loading && <p role="status" className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">{uiText("Loading articles…")}</p>}
      {error && <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"><p>{uiText("Could not load articles.")}</p><Button size="sm" variant="outline" onClick={retry}>{uiText("Try again")}</Button></div>}
      {!loading && !error && !results.length && <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-600">{query ? uiText("No articles match your search.") : uiText("There are no published articles yet.")}</p>}
      {results.length > 0 && <ul className="grid gap-3 sm:grid-cols-2">
        {results.map((story) => <li key={story.id} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
          <h2 className="break-words text-lg font-semibold text-slate-950"><Link href={`/${kind}/${story.id}`} className="hover:text-primary hover:underline">{story.title}</Link></h2>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-slate-600">
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            {dateText(story.createdAt)}
            {story.author ? " · " + story.author : ""}
          </p>
          <Link href={`/${kind}/${story.id}`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"><TranslatedText text={"Read article"} /> <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
        </li>)}
      </ul>}
    </div>
  </main>;
}
