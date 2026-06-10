"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import Link from "next/link";
import { format } from "date-fns";

import { Phone, Mail, Calendar, MapPin, Share2, MessageSquare } from "lucide-react";

const BloodDoner = ({ filterData, bloodGroup }: any) => {
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    setCurrentUrl(window.location.href);
  }, []);

  if (!filterData || filterData.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-50 text-red-200 mb-6 font-bold text-4xl">
          ?
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          No Donors Found
        </h1>
        <p className="text-gray-500 max-w-xs mx-auto">
          We couldn&apos;t find any available donors matching your criteria in this location.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-gray-100 pb-4 mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 flex flex-wrap items-center gap-2 md:gap-3">
          <span className="w-1.5 h-6 md:w-2 md:h-8 bg-primary rounded-full shrink-0"></span>
          <span>Available {bloodGroup} Donors</span>
          <span className="ml-auto md:ml-2 px-3 py-1 bg-red-50 text-primary text-xs md:text-sm rounded-full whitespace-nowrap">
            {filterData.length} Results
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filterData.map((e: any) => (
          <div
            key={e.id}
            className="group bg-white border border-gray-100 rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-red-500/10 transition-all duration-300 flex flex-col md:flex-row relative"
          >
            {/* Blood Group Badge */}
            <div className="absolute right-4 top-4 z-20">
              <div className="bg-gradient-to-br from-red-600 to-rose-500 text-white font-bold px-4 py-2 rounded-2xl shadow-lg transform group-hover:scale-110 transition-transform">
                {e.bloodGroup}
              </div>
            </div>

            {/* Distance Badge */}
            {e.distance !== undefined && e.distance !== Infinity && (
              <div className="absolute left-4 top-4 z-20">
                <div className="bg-white/90 backdrop-blur-sm text-gray-900 font-bold px-3 py-1.5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-1.5 text-xs">
                  <MapPin className="h-3 w-3 text-primary" />
                  {Math.round(e.distance * 10) / 10} km away
                </div>
              </div>
            )}

            {/* Donor Image Container */}
            <div className="w-full md:w-48 h-56 md:h-auto relative overflow-hidden flex-shrink-0">
              <Image
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                src={whyBlood}
                alt={e.fullName}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:hidden"></div>
              <div className="absolute bottom-4 left-4 md:hidden">
                <h3 className="text-white font-bold text-xl">{e.fullName}</h3>
              </div>
            </div>

            {/* Content Container */}
            <div className="p-4 sm:p-6 flex flex-col justify-between flex-1 relative">
              <div>
                <h3 className="hidden md:block text-xl font-bold text-gray-900 mb-1 group-hover:text-primary transition-colors">
                  {e.fullName}
                </h3>

                <div className="flex items-start gap-2 text-gray-600 mb-4">
                  <MapPin className="w-4 h-4 mt-1 flex-shrink-0 text-gray-400" />
                  <p className="text-sm leading-relaxed">
                    Pin-{e.pincode}, {e.city}, {e.district}, {e.state}
                  </p>
                </div>

                <div className="space-y-3">
                  <Link
                    href={`tel:${e.mobileNo}`}
                    className="flex items-center gap-3 text-gray-700 hover:text-primary transition-colors font-medium group/link"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center group-hover/link:bg-red-50 transition-colors">
                      <Phone className="w-4 h-4" />
                    </div>
                    {e.mobileNo}
                  </Link>

                  {e.email && (
                    <Link
                      href={`mailto:${e.email}`}
                      className="flex items-center gap-3 text-gray-700 hover:text-primary transition-colors font-medium group/link"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center group-hover/link:bg-red-50 transition-colors">
                        <Mail className="w-4 h-4" />
                      </div>
                      <span className="truncate max-w-[180px]">{e.email}</span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Joined {format(new Date(e.createdAt), "MMM d, yyyy")}</span>
                </div>

                <Link
                  target="_blank"
                  href={`whatsapp://send?text=Check out this donor on Blood Junction: ${typeof window !== 'undefined' ? window.location.origin : 'https://bloodjunction.com'}/find-blood/${e.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-bold shadow-md shadow-green-200 transition-all hover:-translate-y-0.5"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BloodDoner;
