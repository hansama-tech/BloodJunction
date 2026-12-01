import TranslatedText, { TranslatedDate } from "@/components/custom/TranslatedText";
import Link from "next/link";
import { ArrowLeft, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import renderPublicRichText from "@/lib/public-rich-text";
import { phoneLink, publicWebsite, whatsAppShare } from "@/lib/public-directory";

type Article = {
  id: string; title: string; description: string; author?: string | null; image?: string | null; createdAt: Date;
};
type EventDetails = { date: string; time?: string | null; address: string; mobileNo?: string | null };

export default function PublicArticle({ article, section, event }: { article: Article; section: "blogs" | "news" | "event"; event?: EventDetails }) {
  const cover = publicWebsite(article.image);
  const phone = phoneLink(event?.mobileNo);
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.bloodjunction.com").replace(/\/$/, "");
  const url = `${origin}/${section}/${article.id}`;

  return <main className="bj-page">
    <div className="bj-container-narrow">
      <Link href={"/" + section} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" /><TranslatedText text={section === "event" ? "Back to events" : section === "news" ? "Back to news" : "Back to blogs"} /></Link>
      <article className="bj-surface overflow-hidden">
        {cover && <img src={cover} alt="" className="max-h-72 w-full object-cover" referrerPolicy="no-referrer" />}
        <div className="p-4 sm:p-6">
          <header className="mb-4 border-b border-slate-100 pb-3">
            <h1 className="bj-title">{article.title}</h1>
            <p className="mt-2 break-words text-sm text-slate-600">{[article.author, event?.date ? <TranslatedDate key="event-date" value={event.date} /> : <TranslatedDate key="published-date" value={article.createdAt.toISOString()} />, event?.time].filter(Boolean).map((value, index) => <span key={index}>{index > 0 && " · "}{value}</span>)}</p>
            {event?.address && <p className="mt-2 flex items-start gap-1.5 break-words text-sm text-slate-700"><MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{event.address}</p>}
          </header>
          <div className="space-y-3 break-words text-sm leading-relaxed text-slate-700 [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_pre]:overflow-x-auto [&_ul]:list-disc">
            {article.description ? renderPublicRichText(article.description) : <p><TranslatedText text={"No description has been provided."} /></p>}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {phone && <Button asChild size="sm"><a href={phone}><Phone className="mr-1.5 h-4 w-4" aria-hidden="true" /><TranslatedText text={"Call organizer"} /></a></Button>}
            <Button asChild size="sm" variant="outline"><a href={whatsAppShare(article.title + "\n" + url)} target="_blank" rel="noopener noreferrer"><TranslatedText text={"Share on WhatsApp"} /></a></Button>
          </div>
        </div>
      </article>
    </div>
  </main>;
}
