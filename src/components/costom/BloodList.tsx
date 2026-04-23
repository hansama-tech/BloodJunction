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
  const { data: count, loading: loader } = useStats();

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-6 justify-items-center">
        {bloodGroups.map((bg) => (
          <Link
            key={bg.id}
            href={`/bloodgroup?blood=${encodeURIComponent(bg.id)}`}
            className="group relative flex flex-col items-center justify-center w-full aspect-square max-w-[140px] bg-gradient-to-br from-red-500 via-red-600 to-rose-600 rounded-[2rem] shadow-xl shadow-red-500/20 hover:shadow-2xl hover:shadow-red-500/40 hover:-translate-y-2 transition-all duration-300 overflow-hidden border border-red-400/50"
          >
            {/* Glossy overlay effect */}
            <div className="absolute top-0 left-0 w-full h-[45%] bg-gradient-to-b from-white/25 to-transparent opacity-60 pointer-events-none"></div>
            
            <h1 className="text-3xl md:text-5xl font-black text-white drop-shadow-md mb-2 z-10 tracking-tight">
              {bg.id}
            </h1>
            
            <div className="flex items-center justify-center bg-white/20 backdrop-blur-md px-3 py-1 rounded-full z-10 border border-white/10 shadow-sm">
              {loader ? (
                <CustomLoader size={16} className="text-white" />
              ) : (
                <span className="text-xs md:text-sm font-bold text-white tracking-wide">
                  {count?.[bg.key as keyof StatsData] || 0} Donors
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
      
      <div className="text-center mt-10">
        <Link
          className="inline-flex items-center justify-center gap-2 font-bold text-primary hover:text-red-700 transition-colors group px-6 py-3 rounded-full bg-red-50 hover:bg-red-100"
          href="/blood-bank"
        >
          View All Donors Directory
          <Droplets className="w-4 h-4 group-hover:scale-110 transition-transform" />
        </Link>
      </div>
    </div>
  );
};

export default BloodList;
