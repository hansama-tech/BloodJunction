"use client";
import React from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";

import { Building2, MapPin, Phone, Mail, Globe, Clock, Calendar, ChevronRight, HelpCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "../ui/button";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";

const AllBloodBank = ({ filterData }: any) => {
  const { t } = useLanguage();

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
      <div className="border-b border-gray-100 pb-4 mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 flex flex-wrap items-center gap-2 md:gap-3">
          <span className="w-1.5 h-6 md:w-2 md:h-8 bg-blue-600 rounded-full shrink-0"></span>
          <span>Available Blood Banks</span>
          <span className="ml-auto md:ml-2 px-3 py-1 bg-blue-50 text-blue-600 text-xs md:text-sm rounded-full whitespace-nowrap">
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
            <Link
              href={bloodBankPublicPath(e)}
              className="w-full md:w-64 h-56 md:h-auto relative overflow-hidden flex-shrink-0 bg-blue-50 flex items-center justify-center"
            >
              <Image
                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                src={whyBlood}
                alt={e.organization}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 via-transparent to-transparent" />
            </Link>

            {/* Content Container */}
            <div className="p-4 sm:p-6 md:p-8 flex flex-col justify-between flex-1 relative">
              <div>
                <div className="flex justify-between items-start gap-4 mb-6">
                  <Link href={bloodBankPublicPath(e)} className="group/title">
                    <h3 className="text-2xl font-bold text-gray-900 group-hover/title:text-blue-600 transition-colors">
                      {e.organization}
                    </h3>
                  </Link>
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

                    {e.mobileNo && (
                      <div className="flex items-start gap-3 text-gray-600">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                          <Phone className="w-4 h-4 text-blue-500" />
                        </div>
                        <div className="text-sm">
                          <p className="font-bold text-gray-900">{t('common.contact')}</p>
                          <p>{e.mobileNo}</p>
                          {e.altMobileNo && <p>{e.altMobileNo}</p>}
                        </div>
                      </div>
                    )}

                    {e.email && (
                      <div className="flex items-start gap-3 text-gray-600">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                          <Mail className="w-4 h-4 text-blue-500" />
                        </div>
                        <div className="text-sm">
                          <p className="font-bold text-gray-900">Email</p>
                          <p className="break-all">{e.email}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Inventory Status */}
                  <div className="bg-gray-50/50 rounded-2xl p-3 md:p-4 border border-gray-100">
                    <div className="flex items-center justify-between mb-3 px-1">
                      <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        Live Inventory
                      </h4>
                      {e.lastStockUpdate && (
                        <span className="text-[10px] text-gray-400">
                          Updated {format(new Date(e.lastStockUpdate), "MMM dd")}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 md:gap-2">
                      {[
                        { label: "A+", key: "stockAplus" },
                        { label: "A-", key: "stockAminus" },
                        { label: "B+", key: "stockBplus" },
                        { label: "B-", key: "stockBminus" },
                        { label: "AB+", key: "stockABplus" },
                        { label: "AB-", key: "stockABminus" },
                        { label: "O+", key: "stockOplus" },
                        { label: "O-", key: "stockOminus" },
                      ].map((item) => {
                        const units = e[item.key] || 0;
                        let statusColor = "bg-gray-100 text-gray-400 border-transparent";
                        if (units > 5) statusColor = "bg-green-50 text-green-700 border-green-100";
                        else if (units > 0) statusColor = "bg-amber-50 text-amber-700 border-amber-100";
                        else statusColor = "bg-red-50 text-red-500 border-red-50 opacity-40";

                        return (
                          <div
                            key={item.key}
                            className={`flex flex-col items-center justify-center py-1.5 px-1 md:p-2 rounded-lg md:rounded-xl border ${statusColor} transition-all duration-300`}
                            title={`${units} Units Available`}
                          >
                            <span className="text-[10px] md:text-xs font-black">{item.label}</span>
                            <span className="text-[11px] md:text-xs font-bold leading-none mt-0.5">{units}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Verified since {format(new Date(e.createdAt), "MMMM yyyy")}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  {e.mobileNo && (
                    <Link
                      href={`tel:${e.mobileNo}`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-200 transition-all hover:-translate-y-0.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {t('common.call')}
                    </Link>
                  )}
                  {e.email && (
                    <Link
                      href={`mailto:${e.email}`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-bold shadow-md shadow-gray-200 transition-all hover:-translate-y-0.5"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      {t('common.email')}
                    </Link>
                  )}
                  <Link
                    href={bloodBankPublicPath(e)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-bold shadow-md shadow-green-200 transition-all hover:-translate-y-0.5 ml-auto"
                  >
                    {t("common.view_details")}
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AllBloodBank;
