"use client";
import TranslatedText from "@/components/custom/TranslatedText";
import { usePublicText } from "@/lib/public-page-text";

import React, { useState } from "react";
import Link from "next/link";
import { usePublicFeed } from "@/lib/use-public-feed";
import { campBannerImageSrc } from "@/lib/camp-banner";
import { phoneLink } from "@/lib/public-directory";
import { 
  CalendarHeart, 
  MapPin, 
  Clock, 
  Building2, 
  PhoneCall,
  Search
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import CustomLoader from "@/components/custom/loader";

interface Camp {
  id: string;
  title: string;
  description: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  startAt: string;
  endAt: string | null;
  contactName: string;
  contactPhone: string;
  bannerVariant: string;
  bannerImageUrl: string | null;
  bloodBank: {
    organization: string;
    city: string;
    district: string;
    state: string;
    mobileNo: string;
  };
}

export default function CampsClient() {
  const uiText = usePublicText();
  const { data: camps, loading, error, retry } = usePublicFeed<Camp>("/api/camps/public");
  const [search, setSearch] = useState("");

  const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
  const time = new Intl.DateTimeFormat("en-IN", { timeStyle: "short", timeZone: "Asia/Kolkata" });

  const filteredCamps = camps.filter(camp => {
    const s = search.trim().toLowerCase();
    return (
      camp.title.toLowerCase().includes(s) ||
      camp.city.toLowerCase().includes(s) ||
      camp.district.toLowerCase().includes(s) ||
      camp.bloodBank.organization.toLowerCase().includes(s)
    );
  });

  return (
    <div className="bj-page">
      <main className="bj-container">
        
        {/* Page Header */}
        <div className="bj-page-heading flex-col">
          <h1 className="bj-title">{uiText("Upcoming Blood Camps")}</h1>
          <p className="bj-description">
            {uiText("Find and join a blood donation camp near you. Your participation can save multiple lives.")}
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-3 max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input
              type="text"
              aria-label={uiText("Search camps")}
              placeholder={uiText("Search by city, district, or organization...")}
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Camps Grid */}
        {loading ? (
          <div className="bj-empty flex items-center justify-center">
            <CustomLoader />
          </div>
        ) : error ? (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <p className="mb-2">{uiText("Could not load blood camps.")}</p><Button variant="outline" size="sm" onClick={retry}>{uiText("Try again")}</Button>
          </div>
        ) : filteredCamps.length === 0 ? (
          <div className="bj-empty">
            <CalendarHeart className="mx-auto mb-2 h-6 w-6 text-slate-400" />
            <h3 className="text-base font-semibold text-slate-950">{uiText("No upcoming camps found")}</h3>
            <p className="mt-1 text-slate-600">{uiText("Try adjusting your search criteria or check back later.")}</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCamps.map((camp) => (
              <div key={camp.id} className="bj-surface overflow-hidden">
                <div className="relative flex h-36 items-center justify-center overflow-hidden bg-rose-50">
                  <img src={campBannerImageSrc(camp)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[center_38%]" />
                  <div className="absolute right-2 top-2 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-red-600 shadow-sm">
                    {date.format(new Date(camp.startAt))}
                  </div>
                </div>

                <div className="space-y-2 p-3 sm:p-4">
                  <h3 className="bj-section-title line-clamp-2">{camp.title}</h3>
                  <p className="line-clamp-2 text-sm text-slate-600">{camp.description}</p>
                  
                  <div className="space-y-1.5">
                    <div className="flex items-start text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-3 mt-0.5 text-red-500 shrink-0" />
                      <span>{camp.address}, {camp.city}, {camp.district} - {camp.pincode}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-3 text-amber-500 shrink-0" />
                      <span>{time.format(new Date(camp.startAt))}{camp.endAt ? " – " + time.format(new Date(camp.endAt)) : ""}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Building2 className="w-4 h-4 mr-3 text-blue-500 shrink-0" />
                      <span className="font-semibold">{camp.bloodBank.organization}</span>
                    </div>
                    {phoneLink(camp.contactPhone || camp.bloodBank.mobileNo) && <a className="flex items-center text-sm text-gray-700 hover:text-primary" href={phoneLink(camp.contactPhone || camp.bloodBank.mobileNo)}>
                      <PhoneCall className="w-4 h-4 mr-3 text-green-500 shrink-0" />
                      <span>{uiText("Call")} {camp.contactName || "organizer"}</span>
                    </a>}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm"><Link href={`/camp/${camp.id}`}>{uiText("Camp details")}</Link></Button>
                    <Button asChild size="sm" variant="outline"><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(camp.address + " " + camp.city)}`} target="_blank" rel="noopener noreferrer"><MapPin className="mr-2 h-4 w-4" aria-hidden="true" />{uiText("Directions")}</a></Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
