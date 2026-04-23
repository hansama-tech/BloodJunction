"use client";
import React, { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Building2, Search, Plus } from "lucide-react";
import axios from "axios";
import LocationSelector from "@/components/costom/LocationSelector";
import AllBloodBank from "@/components/costom/AllBloodBank";

const BloodBank = () => {
  // Selected names (for API search)
  const [selectedStateName, setSelectedStateName] = useState("");
  const [selectedDistrictName, setSelectedDistrictName] = useState("");
  const [selectedCityName, setSelectedCityName] = useState("");
  const [searchLat, setSearchLat] = useState<number | null>(null);
  const [searchLng, setSearchLng] = useState<number | null>(null);
  const [searchRadius, setSearchRadius] = useState("30");

  const [bloodbankData, setBloodBankData] = useState<any>();

  // Fetch blood banks
  const getBloodBankData = async () => {
    try {
      let url = `/api/bloodbank?state=${encodeURIComponent(
        selectedStateName
      )}&dist=${encodeURIComponent(
        selectedDistrictName
      )}&city=${encodeURIComponent(selectedCityName)}`;

      if (searchRadius !== "everywhere" && searchLat && searchLng) {
        url += `&lat=${searchLat}&lng=${searchLng}&radius=${searchRadius}`;
      }

      const bloodBanks = await axios.get(url);
      setBloodBankData(bloodBanks.data.data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden pb-12">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-rose-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 z-10">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6 mb-8 md:mb-10">
          <div className="text-left">
            <div className="inline-flex items-center justify-center w-12 h-12 md:w-16 md:h-16 rounded-full bg-red-100 text-primary mb-4 md:mb-6 shadow-inner">
              <Building2 className="w-6 h-6 md:w-8 md:h-8 fill-current" />
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-2 md:mb-4">
              Search <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">Blood Banks</span>
            </h1>
            <p className="text-gray-600 text-base md:text-lg max-w-2xl">
              Locate registered blood banks and storage facilities across India. Filter by your location to find the nearest center.
            </p>
          </div>

          <Link href="/add-bloodbank">
            <Button className="h-12 md:h-14 px-6 rounded-xl bg-white border border-gray-200 hover:border-primary/30 hover:bg-red-50 text-gray-900 font-bold shadow-sm hover:shadow transition-all flex items-center gap-2 group">
              <div className="bg-red-100 text-primary p-2 rounded-lg group-hover:scale-110 transition-transform">
                <Plus className="w-5 h-5" />
              </div>
              Add Blood Bank
            </Button>
          </Link>
        </div>

        {/* Search Container */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 mb-8 md:mb-12">
          <div className="h-2 w-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400 rounded-t-3xl"></div>

          <div className="p-4 md:p-8">
            <div className="flex flex-col md:flex-row items-center gap-4">

              {/* Location Selector */}
              <div className="w-full md:flex-1">
                <div className="relative">
                  <LocationSelector
                    placeholder="Search State, District or City..."
                    onLocationSelect={(data) => {
                      setSelectedStateName(data.state || "");
                      setSelectedDistrictName(data.district || "");
                      setSelectedCityName(data.city || "");
                      setSearchLat(data.coordinates?.[1] || null);
                      setSearchLng(data.coordinates?.[0] || null);
                    }}
                  />
                </div>
              </div>

              {/* Distance Filter */}
              <div className="w-full md:w-1/4">
                <Select defaultValue="30" onValueChange={(value) => setSearchRadius(value)}>
                  <SelectTrigger className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-14 px-4 shadow-sm font-semibold text-gray-700 w-full">
                    <SelectValue placeholder="Distance" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                    <SelectItem value="everywhere" className="font-bold text-gray-700">Everywhere</SelectItem>
                    <SelectItem value="10" className="font-bold text-gray-700">Within 10 km</SelectItem>
                    <SelectItem value="30" className="font-bold text-gray-700">Within 30 km</SelectItem>
                    <SelectItem value="60" className="font-bold text-gray-700">Within 60 km</SelectItem>
                    <SelectItem value="100" className="font-bold text-gray-700">Within 100 km</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Search Button */}
              <div className="w-full md:w-auto flex-shrink-0">
                <Button
                  onClick={getBloodBankData}
                  className="w-full md:w-auto h-14 px-8 rounded-xl bg-primary hover:bg-red-700 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-2"
                >
                  <Search className="w-5 h-5" />
                  SEARCH
                </Button>
              </div>

            </div>
          </div>
        </div>

        {/* Results Data */}
        <div className="w-full min-h-[400px]">
          <AllBloodBank filterData={bloodbankData} />
        </div>

      </main>
    </div>
  );
};

export default BloodBank;
