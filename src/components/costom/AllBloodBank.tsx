"use client";
import React, { useEffect, useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";

import { Building2, MapPin, Phone, Mail, Globe, Clock, Calendar, Share2 } from "lucide-react";

const AllBloodBank = ({ filterData }: any) => {
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    setCurrentUrl(window.location.href);
  }, []);

  if (!filterData || filterData.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-50 text-blue-200 mb-6 font-bold text-4xl text-blue-600">
          ?
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          No Blood Banks Found
        </h1>
        <p className="text-gray-500 max-w-xs mx-auto">
          We couldn&apos;t find any blood banks matching your criteria in this location.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
          Available Blood Banks
          <span className="ml-2 px-3 py-1 bg-blue-50 text-blue-600 text-sm rounded-full">
            {filterData.length} Results
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filterData.map((e: any) => (
          <div
            key={e.id}
            className="group bg-white border border-gray-100 rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 flex flex-col md:flex-row relative"
          >
            {/* Distance Badge */}
            {e.distance !== undefined && e.distance !== Infinity && (
              <div className="absolute left-4 top-4 z-20">
                <div className="bg-white/90 backdrop-blur-sm text-gray-900 font-bold px-3 py-1.5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-1.5 text-xs">
                  <MapPin className="h-3 w-3 text-blue-600" />
                  {Math.round(e.distance * 10) / 10} km away
                </div>
              </div>
            )}

            {/* Blood Bank Image Container */}
            <div className="w-full md:w-64 h-56 md:h-auto relative overflow-hidden flex-shrink-0 bg-blue-50 flex items-center justify-center">
              <Image
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                src={whyBlood}
                alt={e.organization}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 via-transparent to-transparent"></div>
            </div>

            {/* Content Container */}
            <div className="p-8 flex flex-col justify-between flex-1 relative">
              <div>
                <div className="flex justify-between items-start gap-4 mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {e.organization}
                  </h3>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left Column: Address & Time */}
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 text-gray-600">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-4 h-4 text-blue-500" />
                      </div>
                      <div className="text-sm">
                        <p className="font-bold text-gray-900">Address</p>
                        <p>{e.address}</p>
                        <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">
                          {e.district}, {e.state}, {e.city} - {e.pincode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 text-gray-600">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                        <Clock className="w-4 h-4 text-blue-500" />
                      </div>
                      <div className="text-sm">
                        <p className="font-bold text-gray-900">Service Hours</p>
                        <p>{e.serviceTime || "24/7 Available"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Contact & Online */}
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 text-gray-600">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0 font-bold text-blue-500">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div className="text-sm">
                        <p className="font-bold text-gray-900">Contact</p>
                        <div className="flex flex-wrap gap-x-3">
                          <Link href={`tel:${e.mobileNo}`} className="hover:text-blue-600 transition-colors">{e.mobileNo}</Link>
                          {e.altMobileNo && (
                            <>
                              <span className="text-gray-300">|</span>
                              <Link href={`tel:${e.altMobileNo}`} className="hover:text-blue-600 transition-colors">{e.altMobileNo}</Link>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {(e.email || e.website) && (
                      <div className="flex items-start gap-3 text-gray-600">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                          {e.website ? <Globe className="w-4 h-4 text-blue-500" /> : <Mail className="w-4 h-4 text-blue-500" />}
                        </div>
                        <div className="text-sm">
                          <p className="font-bold text-gray-900">{e.website ? "Online" : "Email"}</p>
                          {e.website ? (
                            <Link href={e.website} target="_blank" className="hover:text-blue-600 transition-colors truncate block max-w-[200px]">
                              {e.website.replace(/^https?:\/\//, '')}
                            </Link>
                          ) : (
                            <Link href={`mailto:${e.email}`} className="hover:text-blue-600 transition-colors">{e.email}</Link>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Verified since {format(new Date(e.createdAt), "MMMM yyyy")}</span>
                </div>

                <Link
                  href={`whatsapp://send?text=Find this Blood Bank on Blood Junction: ${currentUrl}/${e.id}`}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-green-200 transition-all hover:-translate-y-0.5"
                >
                  <Share2 className="w-4 h-4" />
                  Share Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AllBloodBank;
