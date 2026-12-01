"use client";
import TranslatedText from "@/components/custom/TranslatedText";
import { usePublicText } from "@/lib/public-page-text";
import Image from "next/image";
import CustomLoader from "@/components/custom/loader";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Share2,
  Clock,
  MapPin,
  User,
  ChevronRight,
  CalendarDays,
} from "lucide-react";
import axios from "axios";
import parsers from "@/lib/public-rich-text";
import { indiaToday, isCalendarDate, whatsAppShare } from "@/lib/public-directory";
import {
  campBannerImageSrc,
  campListingCardGradientClass,
  campListingChipClass,
  normalizeCampBannerVariant,
} from "@/lib/camp-banner";

type DriveItem =
  | { kind: "event"; key: string; data: any }
  | { kind: "camp"; key: string; data: any };

function sortTime(item: DriveItem): number {
  if (item.kind === "event") {
    const t = new Date(item.data.date).getTime();
    return Number.isNaN(t) ? Infinity : t;
  }
  return new Date(item.data.startAt).getTime();
}

const Event = () => {
  const uiText = usePublicText();
  const [currentUrl, setCurrentUrl] = useState("");
  const [items, setItems] = useState<DriveItem[]>([]);
  const [loader, setLoader] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadDrives = async () => {
    setLoader(true);
    setLoadError(false);
    try {
      const [eventsRes, campsRes] = await Promise.allSettled([
        axios.get("/api/event"),
        axios.get("/api/camps/public"),
      ]);
      const events = eventsRes.status === "fulfilled" && eventsRes.value.data?.success ? eventsRes.value.data.data : null;
      const camps = campsRes.status === "fulfilled" && campsRes.value.data?.success ? campsRes.value.data.data : null;
      setLoadError(!Array.isArray(events) || !Array.isArray(camps));
      const rawEvents = Array.isArray(events)
        ? events.filter((event) => isCalendarDate(event.date) && event.date >= indiaToday())
        : [];
      const rawCamps = Array.isArray(camps) ? camps : [];
      const merged: DriveItem[] = [
        ...rawEvents.map((data: any) => ({ kind: "event" as const, key: `event-${data.id}`, data })),
        ...rawCamps.map((data: any) => ({ kind: "camp" as const, key: `camp-${data.id}`, data })),
      ].sort((a, b) => sortTime(a) - sortTime(b));
      setItems(merged);
    } catch {
      setItems([]);
      setLoadError(true);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    loadDrives();
    setCurrentUrl(window.location.href);
  }, []);

  const shareCampText = (title: string, id: string) => {
    const base = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${base}/camp/${id}`;
    return encodeURIComponent(`Blood donation camp: ${title}\n${url}`);
  };

  return (
    <div className="bj-page">
      <main className="bj-container">
        <div className="bj-page-heading">
          <div>
            <h1 className="bj-title">{uiText("Upcoming Events")}</h1>
            <p className="bj-description">
              {uiText("Approved community events and scheduled blood bank camps in one place.")}
            </p>
          </div>
          <Button asChild><Link href="/add-event"><Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />{uiText("Host an Event")}</Link></Button>
        </div>

        {loadError && <div role="alert" className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
          {uiText("Some event listings could not be loaded.")}<Button size="sm" variant="outline" onClick={() => void loadDrives()}>{uiText("Try again")}</Button>
        </div>}
        {loader ? (
          <div className="bj-empty flex items-center justify-center">
            <CustomLoader size={48} text={uiText("Loading events…")} />
          </div>
        ) : items.length === 0 && loadError ? null : items.length === 0 ? (
          <div className="bj-empty">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-md bg-rose-50 text-primary">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-slate-950">{uiText("No Events Scheduled")}</h3>
            <p className="mx-auto mb-3 mt-1 max-w-md text-slate-600">
              {uiText("There are currently no approved events or upcoming bank camps. Check back later or host your own!")}
            </p>
            <Button asChild size="sm" variant="outline"><Link href="/add-event"><Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />{uiText("Host an Event")}</Link></Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              if (item.kind === "event") {
                const e = item.data;
                return (
                  <div
                    key={item.key}
                    className="bj-surface group flex flex-col overflow-hidden"
                  >
                    <div className="relative h-36 w-full overflow-hidden bg-gray-100">
                      <Image
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        src="/camp-banners/community-registration.jpg"
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 350px, (min-width: 640px) 50vw, 100vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                      <div className="absolute bottom-4 left-4 right-16 text-white">
                        <h2 className="text-xl font-bold line-clamp-2 leading-tight">{e.title}</h2>
                      </div>
                    </div>

                    <div className="relative flex flex-1 flex-col p-3 sm:p-4">
                      <div className="absolute -top-6 right-3 rounded-lg bg-white shadow-sm border border-gray-100 flex w-12 flex-col items-center justify-center p-1.5 text-center z-10">
                        <span className="text-primary font-black text-xl leading-none">
                          {e.date ? e.date.split("-")[2] || "00" : "00"}
                        </span>
                        <span className="text-gray-500 text-xs font-bold uppercase mt-1 leading-none">
                          {e.date ? new Date(e.date).toLocaleString("default", { month: "short" }) : "—"}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-col gap-1.5 text-sm text-slate-600">
                        <div className="flex items-start gap-2">
                          <Clock className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          <span>{e.time || uiText("To be announced")}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <User className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          <span>
                            {uiText("Organized by")} <span className="font-semibold text-gray-900">{e.author || uiText("Anonymous")}</span>
                          </span>
                        </div>
                      </div>

                      <div className="my-2 border-t border-slate-100 py-2 text-gray-500 text-sm line-clamp-3 prose prose-sm max-w-none">
                        {parsers(e.description || "")}
                      </div>

                      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2">
                        <Link
                          href={whatsAppShare(`${currentUrl.split("?")[0]}/${e.id}`)}
                          className="inline-flex items-center text-gray-500 hover:text-green-600 transition-colors"
                          title={uiText("Share on WhatsApp")}
                        >
                          <Share2 className="w-5 h-5" />
                        </Link>

                        <Link href={`/event/${e.id}`}>
                          <Button
                            variant="ghost"
                            className="text-primary hover:text-red-700 hover:bg-red-50 rounded-full font-semibold"
                          >
                            {uiText("Read More")} <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              }

              const c = item.data;
              const start = c.startAt ? new Date(c.startAt) : null;
              const organizer = c.contactName || c.bloodBank?.organization || "Blood bank";
              const addressLine = [c.address, c.city].filter(Boolean).join(" · ") || c.city || "—";
              const campBanner = normalizeCampBannerVariant(c.bannerVariant);
              const isTealBanner = campBanner === "B";

              return (
                <div
                  key={item.key}
                  className={`bj-surface group flex flex-col overflow-hidden ${
                    isTealBanner ? "border border-teal-100" : "border border-red-100"
                  }`}
                >
                  <div className={`relative h-36 w-full overflow-hidden ${isTealBanner ? "bg-slate-950" : "bg-red-950"}`}>
                    <img
                      src={campBannerImageSrc(c)}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover object-[center_38%] transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${campListingCardGradientClass(c.bannerVariant)}`}
                    />
                    <span
                      className={`absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md ${campListingChipClass(c.bannerVariant)}`}
                    >
                      {uiText("Blood bank camp")}
                    </span>
                    <div className="absolute bottom-4 left-4 right-16 text-white">
                      <h2 className="text-xl font-bold line-clamp-2 leading-tight">{c.title}</h2>
                    </div>
                  </div>

                  <div className="relative flex flex-1 flex-col p-3 sm:p-4">
                    {start ? (
                      <div
                        className={`absolute -top-6 right-3 rounded-lg bg-white shadow-sm flex w-12 flex-col items-center justify-center p-1.5 text-center z-10 ${
                          isTealBanner ? "border border-teal-100" : "border border-red-100"
                        }`}
                      >
                        <span
                          className={`font-black text-xl leading-none ${
                            isTealBanner ? "text-teal-700" : "text-red-700"
                          }`}
                        >
                          {start.getDate()}
                        </span>
                        <span className="text-gray-500 text-xs font-bold uppercase mt-1 leading-none">
                          {start.toLocaleString("default", { month: "short" })}
                        </span>
                      </div>
                    ) : null}

                    <div className="mt-3 flex flex-col gap-1.5 text-sm text-slate-600">
                      {start ? (
                        <div className="flex items-start gap-2">
                          <Clock className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          <span>
                            {start.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                          </span>
                        </div>
                      ) : null}
                      <div className="flex items-start gap-2">
                        <User className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                        <span>
                          <span className="font-semibold text-gray-900">{organizer}</span>
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                        <span className="line-clamp-2">{addressLine}</span>
                      </div>
                    </div>

                    <div className="my-2 border-t border-slate-100 py-2 text-gray-500 text-sm line-clamp-3">
                      {c.description ? <p>{c.description}</p> : <p className="text-gray-400 italic">{uiText("Scheduled donation camp")}</p>}
                    </div>

                    <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2">
                      <a
                        href={`https://wa.me/?text=${shareCampText(c.title, c.id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-gray-500 hover:text-green-600 transition-colors"
                        title={uiText("Share on WhatsApp")}
                      >
                        <Share2 className="w-5 h-5" />
                      </a>
                      <Link href={`/camp/${c.id}`}>
                        <Button
                          variant="ghost"
                          className={
                            isTealBanner
                              ? "text-teal-800 hover:text-teal-950 hover:bg-teal-50 rounded-full font-semibold"
                              : "text-red-700 hover:text-red-900 hover:bg-red-50 rounded-full font-semibold"
                          }
                        >
                          {uiText("Details")} <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Event;
