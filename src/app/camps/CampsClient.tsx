"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { format } from "date-fns";
import { 
  CalendarHeart, 
  MapPin, 
  Clock, 
  Building2, 
  PhoneCall,
  Search,
  Users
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
  endAt: string;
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
  const [camps, setCamps] = useState<Camp[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCamps = async () => {
      try {
        const res = await axios.get("/api/camps/public");
        if (res.data?.success) {
          setCamps(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch camps", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCamps();
  }, []);

  const filteredCamps = camps.filter(camp => {
    const s = search.toLowerCase();
    return (
      camp.title.toLowerCase().includes(s) ||
      camp.city.toLowerCase().includes(s) ||
      camp.district.toLowerCase().includes(s) ||
      camp.bloodBank.organization.toLowerCase().includes(s)
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden pb-12">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 z-10">
        
        {/* Page Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-primary mb-6 shadow-inner">
            <CalendarHeart className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4">
            Upcoming <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">Blood Camps</span>
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Find and join a blood donation camp near you. Your participation can save multiple lives.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search by city, district, or organization..."
              className="pl-12 h-14 rounded-2xl bg-white border-gray-200 shadow-sm text-lg focus:ring-primary/20"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Camps Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <CustomLoader />
          </div>
        ) : filteredCamps.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <CalendarHeart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900">No upcoming camps found</h3>
            <p className="text-gray-500 mt-2">Try adjusting your search criteria or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCamps.map((camp) => (
              <div key={camp.id} className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                <div className="h-48 bg-gradient-to-br from-red-100 to-orange-50 relative overflow-hidden flex items-center justify-center p-4">
                  {camp.bannerImageUrl ? (
                    <img src={camp.bannerImageUrl} alt={camp.title} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <div className="text-center">
                      <Users className="w-16 h-16 text-red-200 mx-auto mb-2" />
                      <p className="font-black text-red-800 text-lg opacity-50 uppercase tracking-widest">{camp.bannerVariant}</p>
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-red-600 shadow-sm">
                    {format(new Date(camp.startAt), "MMM d, yyyy")}
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-black text-gray-900 mb-2 line-clamp-2">{camp.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">{camp.description}</p>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-start text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-3 mt-0.5 text-red-500 shrink-0" />
                      <span>{camp.address}, {camp.city}, {camp.district} - {camp.pincode}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-3 text-amber-500 shrink-0" />
                      <span>{format(new Date(camp.startAt), "h:mm a")} - {format(new Date(camp.endAt), "h:mm a")}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Building2 className="w-4 h-4 mr-3 text-blue-500 shrink-0" />
                      <span className="font-semibold">{camp.bloodBank.organization}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <PhoneCall className="w-4 h-4 mr-3 text-green-500 shrink-0" />
                      <span>{camp.contactName} ({camp.contactPhone})</span>
                    </div>
                  </div>

                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(camp.address + ' ' + camp.city)}`} target="_blank" rel="noreferrer">
                    <Button className="w-full rounded-xl h-12 font-bold bg-gray-50 hover:bg-red-50 text-gray-900 hover:text-red-600 border border-gray-200 hover:border-red-200 transition-colors">
                      <MapPin className="w-4 h-4 mr-2" /> View on Map
                    </Button>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
