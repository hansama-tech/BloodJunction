"use client";
import Image from "next/image";
import CustomLoader from "@/components/custom/loader";
import React, { useEffect, useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Share2,
  Clock,
  MapPin,
  User,
  ChevronRight,
  Activity,
  CalendarDays,
} from "lucide-react";
import axios from "axios";
import parsers from "html-react-parser";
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
  const [currentUrl, setCurrentUrl] = useState("");
  const [items, setItems] = useState<DriveItem[]>([]);
  const [loader, setLoader] = useState(false);

  const loadDrives = async () => {
    setLoader(true);
    try {
      const [eventsRes, campsRes] = await Promise.all([
        axios.get("/api/event"),
        axios.get("/api/camps/public"),
      ]);
      const rawEvents = Array.isArray(eventsRes.data?.data)
        ? [...eventsRes.data.data].reverse()
        : [];
      const rawCamps = Array.isArray(campsRes.data?.data) ? campsRes.data.data : [];
      const merged: DriveItem[] = [
        ...rawEvents.map((data: any) => ({ kind: "event" as const, key: `event-${data.id}`, data })),
        ...rawCamps.map((data: any) => ({ kind: "camp" as const, key: `camp-${data.id}`, data })),
      ].sort((a, b) => sortTime(a) - sortTime(b));
      setItems(merged);
    } catch {
      setItems([]);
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
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-8 md:mb-12">
          <div>
            <div className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium bg-red-50 text-primary mb-4 border border-red-100">
              <Activity className="w-4 h-4 mr-2" /> Community Drives
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-2">
              Upcoming <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">Events</span>
            </h1>
            <p className="text-gray-600 text-lg max-w-2xl">
              Approved community events and scheduled blood bank camps in one place.
            </p>
          </div>
          <Link href="/add-event">
            <Button className="rounded-full shadow-md bg-primary hover:bg-red-700 h-12 px-6">
              <Plus className="w-5 h-5 mr-2" /> Host an Event
            </Button>
          </Link>
        </div>

        {loader ? (
          <div className="flex flex-col items-center justify-center py-20">
            <CustomLoader size={48} text="Loading events…" />
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl soft-shadow border border-gray-100 p-8 md:p-12 text-center max-w-2xl mx-auto mt-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 text-primary mb-6">
              <CalendarDays className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Events Scheduled</h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              There are currently no approved events or upcoming bank camps. Check back later or host your own!
            </p>
            <Link href="/add-event">
              <Button variant="outline" className="rounded-full border-gray-200">
                <Plus className="w-4 h-4 mr-2" /> Host an Event
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item) => {
              if (item.kind === "event") {
                const e = item.data;
                return (
                  <div
                    key={item.key}
                    className="group flex flex-col bg-white rounded-3xl soft-shadow border border-gray-100 overflow-hidden hover-lift"
                  >
                    <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                      <Image
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        src={whyBlood}
                        alt={e.title || "Event Image"}
                        fill
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <h2 className="text-xl font-bold line-clamp-2 leading-tight">{e.title}</h2>
                      </div>
                    </div>

                    <div className="flex-1 p-6 flex flex-col relative">
                      <div className="absolute -top-10 right-6 bg-white rounded-2xl shadow-lg border border-gray-100 p-3 flex flex-col items-center justify-center w-16 h-18 text-center z-10">
                        <span className="text-primary font-black text-xl leading-none">
                          {e.date ? e.date.split("-")[2] || "00" : "00"}
                        </span>
                        <span className="text-gray-500 text-xs font-bold uppercase mt-1 leading-none">
                          {e.date ? new Date(e.date).toLocaleString("default", { month: "short" }) : "Mon"}
                        </span>
                      </div>

                      <div className="flex flex-col gap-3 mt-2 text-sm text-gray-600">
                        <div className="flex items-start gap-2">
                          <Clock className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          <span>{e.time || "To be announced"}</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <User className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          <span>
                            Organized by <span className="font-semibold text-gray-900">{e.author || "Anonymous"}</span>
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-50 pb-6 text-gray-500 text-sm line-clamp-3 prose prose-sm max-w-none">
                        {parsers(e.description || "")}
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100">
                        <Link
                          href={`whatsapp://send?text=${currentUrl}/${e.id}`}
                          className="inline-flex items-center text-gray-500 hover:text-green-600 transition-colors"
                          title="Share on WhatsApp"
                        >
                          <Share2 className="w-5 h-5" />
                        </Link>

                        <Link href={`/event/${e.id}`}>
                          <Button
                            variant="ghost"
                            className="text-primary hover:text-red-700 hover:bg-red-50 rounded-full font-semibold"
                          >
                            Read More <ChevronRight className="w-4 h-4 ml-1" />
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
                  className={`group flex flex-col bg-white rounded-3xl soft-shadow overflow-hidden hover-lift ${
                    isTealBanner ? "border border-teal-100" : "border border-red-100"
                  }`}
                >
                  <div className={`relative h-48 w-full overflow-hidden ${isTealBanner ? "bg-slate-950" : "bg-red-950"}`}>
                    <img
                      src={campBannerImageSrc(c)}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${campListingCardGradientClass(c.bannerVariant)}`}
                    />
                    <span
                      className={`absolute top-3 left-3 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md ${campListingChipClass(c.bannerVariant)}`}
                    >
                      Blood bank camp
                    </span>
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h2 className="text-xl font-bold line-clamp-2 leading-tight">{c.title}</h2>
                    </div>
                  </div>

                  <div className="flex-1 p-6 flex flex-col relative">
                    {start ? (
                      <div
                        className={`absolute -top-10 right-6 bg-white rounded-2xl shadow-lg p-3 flex flex-col items-center justify-center w-16 text-center z-10 ${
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

                    <div className="flex flex-col gap-3 mt-2 text-sm text-gray-600">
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

                    <div className="mt-4 pt-4 border-t border-gray-50 pb-6 text-gray-500 text-sm line-clamp-3">
                      {c.description ? <p>{c.description}</p> : <p className="text-gray-400 italic">Scheduled donation camp</p>}
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100">
                      <a
                        href={`https://wa.me/?text=${shareCampText(c.title, c.id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-gray-500 hover:text-green-600 transition-colors"
                        title="Share on WhatsApp"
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
                          Details <ChevronRight className="w-4 h-4 ml-1" />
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
