"use client";
import { usePublicText } from "@/lib/public-page-text";

import Link from "next/link";
import React from "react";
import { Droplets } from "lucide-react";
import { useStats } from "@/lib/useStats";
import CustomLoader from "./loader";
import { StatsData } from "@/lib/types";

const bloodGroups = [
  { id: "A-", key: "bloodGroupAN" },
  { id: "A+", key: "bloodGroupAP" },
  { id: "AB-", key: "bloodGroupABN" },
  { id: "AB+", key: "bloodGroupABP" },
  { id: "B-", key: "bloodGroupBN" },
  { id: "B+", key: "bloodGroupBP" },
  { id: "O-", key: "bloodGroupON" },
  { id: "O+", key: "bloodGroupOP" },
];

const BloodList = () => {
  const uiText = usePublicText();
  const { data: count, loading: loader } = useStats();

  return (
    <div className="w-full">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {bloodGroups.map((bg) => (
          <Link
            key={bg.id}
            href={`/find-blood?bloodGroup=${encodeURIComponent(bg.id)}`}
            className="flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-rose-100 bg-rose-50 px-1 py-2 hover:border-rose-300"
          >
            {/* Glossy overlay effect */}
            <span className="text-lg font-semibold text-rose-900">
              {bg.id}
            </span>
            
            <div className="text-center">
              {loader ? (
                <CustomLoader size={16} className="text-white" />
              ) : (
                <span className="text-[11px] font-medium text-rose-900">
                  {count ? `${count[bg.key as keyof StatsData] ?? 0} available` : uiText("Find donors")}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
      
      <div className="mt-3">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          href="/find-blood"
        >
          {uiText("View All Donors Directory")}
          <Droplets className="w-4 h-4 group-hover:scale-110 transition-transform" />
        </Link>
      </div>
    </div>
  );
};

export default BloodList;
