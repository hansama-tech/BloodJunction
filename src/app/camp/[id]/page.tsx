"use client";
import { usePublicText } from "@/lib/public-page-text";

import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { ArrowLeft, Building2, Calendar, Clock, MapPin, Phone } from "lucide-react";
import CustomLoader from "@/components/custom/loader";
import { Button } from "@/components/ui/button";
import {
  campBannerImageSrc,
  campListingCardGradientClass,
  normalizeCampBannerVariant,
} from "@/lib/camp-banner";

export default function PublicCampDetailPage() {
  const uiText = usePublicText();
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";
  const [camp, setCamp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/camps/public?id=${encodeURIComponent(id)}`);
        if (!cancelled) {
          setCamp(res.data?.data ?? null);
          setNotFound(!res.data?.data);
        }
      } catch {
        if (!cancelled) {
          setNotFound(true);
          setCamp(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!id || loading) {
    return (
      <main className="bj-page"><div className="bj-container-narrow bj-empty flex items-center justify-center">
        <CustomLoader text={uiText("Loading…")} />
      </div></main>
    );
  }

  if (notFound || !camp) {
    return (
      <main className="bj-page"><div className="bj-container-narrow bj-empty">
        <p className="mb-3">{uiText("This camp is not listed or may have ended.")}</p>
        <Button asChild size="sm" variant="outline">
          <Link href="/event"><ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />{uiText("Back to events")}</Link>
        </Button>
      </div></main>
    );
  }

  const org = camp.bloodBank?.organization ?? "Blood bank drive";
  const phone = camp.contactPhone || camp.bloodBank?.mobileNo;
  const start = camp.startAt ? new Date(camp.startAt) : null;
  const end = camp.endAt ? new Date(camp.endAt) : null;
  const isTeal = normalizeCampBannerVariant(camp.bannerVariant) === "B";
  const iconAccent = isTeal ? "text-teal-600" : "text-red-600";
  const callBox = isTeal
    ? "bg-teal-50 text-teal-900 hover:bg-teal-100"
    : "bg-red-50 text-red-800 hover:bg-red-100";

  return (
    <div className="bj-page">
      <div className="bj-container-narrow bj-surface overflow-hidden">
        <div className="relative flex min-h-44 w-full items-end bg-neutral-900 sm:min-h-52">
          <img
            src={campBannerImageSrc(camp)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[center_38%]"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${campListingCardGradientClass(camp.bannerVariant)} mix-blend-multiply`} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
          <div className="relative z-10 min-w-0 px-4 pb-4 pt-14">
            <p className="text-white/85 text-[11px] font-black uppercase tracking-widest mb-2 drop-shadow-sm">
              {uiText("Blood bank camp")}
            </p>
            <h1 className="break-words text-2xl font-bold leading-tight text-white drop-shadow-md md:text-3xl">{camp.title}</h1>
          </div>
        </div>
        {camp.description ? (
          <div className="border-b border-slate-100 bg-slate-50 p-3 sm:p-4">
            <p className="text-sm text-gray-800 leading-relaxed">{camp.description}</p>
          </div>
        ) : null}
        <div className="space-y-3 p-3 sm:p-4">
          {start ? (
            <div className="flex gap-3 text-gray-700">
              <Calendar className={`w-5 h-5 shrink-0 ${iconAccent}`} />
              <div>
                <p className="font-bold text-gray-900">{start.toLocaleDateString(undefined, { dateStyle: "full" })}</p>
                <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                  <Clock className="w-4 h-4 shrink-0" />
                  {start.toLocaleTimeString(undefined, { timeStyle: "short" })}
                  {end ? ` — ${end.toLocaleTimeString(undefined, { timeStyle: "short" })}` : ""}
                </p>
              </div>
            </div>
          ) : null}
          <div className="flex gap-3 text-gray-700">
            <MapPin className={`w-5 h-5 shrink-0 ${iconAccent}`} />
            <div>
              <p className="font-semibold text-gray-900">{camp.address}</p>
              <p className="text-sm text-gray-600">
                {[camp.city, camp.district, camp.state].filter(Boolean).join(", ")}
                {camp.pincode ? ` — ${camp.pincode}` : ""}
              </p>
            </div>
          </div>
          <div className="flex gap-3 text-gray-700">
            <Building2 className={`w-5 h-5 shrink-0 ${iconAccent}`} />
            <div>
              <p className="text-xs font-black uppercase text-gray-400">{uiText("Organizer")}</p>
              <p className="font-semibold text-gray-900">{org}</p>
              {camp.contactName ? <p className="text-sm text-gray-600">{camp.contactName}</p> : null}
            </div>
          </div>
          {phone ? (
            <a
              href={`tel:${String(phone).replace(/\s/g, "")}`}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-sm transition-colors ${callBox}`}
            >
              <Phone className="w-4 h-4" /> {uiText("Call")} {phone}
            </a>
          ) : null}
        </div>
        <div className="border-t border-slate-100 px-3 py-2 sm:px-4">
          <Button asChild variant="ghost" size="sm">
            <Link href="/event"><ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />{uiText("All upcoming drives")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
