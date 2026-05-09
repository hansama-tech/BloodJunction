"use client";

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
      <div className="min-h-[50vh] flex items-center justify-center">
        <CustomLoader text="Loading…" />
      </div>
    );
  }

  if (notFound || !camp) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-gray-600 mb-6">This camp is not listed or may have ended.</p>
        <Link href="/event">
          <Button variant="outline" className="rounded-xl">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to events
          </Button>
        </Link>
      </div>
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
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="relative h-56 md:h-64 w-full bg-neutral-900">
          <img
            src={campBannerImageSrc(camp)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${campListingCardGradientClass(camp.bannerVariant)} mix-blend-multiply`} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
          <div className="relative z-10 flex flex-col justify-end h-full px-6 py-8">
            <p className="text-white/85 text-[11px] font-black uppercase tracking-widest mb-2 drop-shadow-sm">
              Blood bank camp
            </p>
            <h1 className="text-2xl md:text-3xl font-black leading-tight text-white drop-shadow-md">{camp.title}</h1>
          </div>
        </div>
        {camp.description ? (
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <p className="text-sm text-gray-800 leading-relaxed">{camp.description}</p>
          </div>
        ) : null}
        <div className="p-6 space-y-5">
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
              <p className="text-xs font-black uppercase text-gray-400">Organizer</p>
              <p className="font-semibold text-gray-900">{org}</p>
              {camp.contactName ? <p className="text-sm text-gray-600">{camp.contactName}</p> : null}
            </div>
          </div>
          {phone ? (
            <a
              href={`tel:${String(phone).replace(/\s/g, "")}`}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-sm transition-colors ${callBox}`}
            >
              <Phone className="w-4 h-4" /> Call {phone}
            </a>
          ) : null}
        </div>
        <div className="px-6 pb-8 pt-2">
          <Link href="/event">
            <Button variant="ghost" className="rounded-xl">
              <ArrowLeft className="w-4 h-4 mr-2" /> All upcoming drives
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
