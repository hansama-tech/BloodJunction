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
import BloodDoner from "@/components/custom/BloodDoner";
import axios from "axios";
import LocationSelector from "@/components/custom/LocationSelector";
import { Droplets, Search, Map as MapIcon, List as ListIcon } from "lucide-react";
import dynamic from "next/dynamic";

const MapComponent = dynamic(() => import("@/components/custom/MapComponent"), { ssr: false });

const FindBlood = () => {
  const bloodcat = ["A-", "A+", "AB-", "AB+", "B-", "B+", "O-", "O+"];
  
  const [viewMode, setViewMode] = useState<"LIST" | "MAP">("LIST");

  const [selectedStateName, setSelectedStateName] = useState("");
  const [selectedDistrictName, setSelectedDistrictName] = useState("");
  const [selectedCityName, setSelectedCityName] = useState("");
  const [searchLat, setSearchLat] = useState<number | null>(null);
  const [searchLng, setSearchLng] = useState<number | null>(null);
  const [searchRadius, setSearchRadius] = useState("30");

  // Search filters
  const [bloodGroup, setBloodGroup] = useState("");
  const [donarData, setDonarData] = useState<any>();



  // Fetch donors by NAME or Distance
  const getBloodDonarData = async () => {
    try {
      let url = `/api/doner?state=${encodeURIComponent(selectedStateName)}&dist=${encodeURIComponent(selectedDistrictName)}&city=${encodeURIComponent(selectedCityName)}`;
      if (searchRadius !== "everywhere" && searchLat && searchLng) {
        url += `&lat=${searchLat}&lng=${searchLng}&radius=${searchRadius}`;
      }
      const bloodDonars = await axios.get(url);
      setDonarData(bloodDonars.data.data);
    } catch (err) {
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
        <div className="text-center mb-8 md:mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-primary mb-4 md:mb-6 shadow-inner">
            <Droplets className="w-8 h-8 fill-current" />
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4">
            Find A <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">Donor</span>
          </h1>
          <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto">
            Search for available blood donors near your location. Select a blood group and enter an area to see the list.
          </p>
        </div>

        {/* Search Container */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 mb-8 md:mb-12">
          <div className="h-2 w-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400 rounded-t-3xl"></div>

          <div className="p-4 md:p-8">
            <div className="flex flex-col md:flex-row items-center gap-4">

              {/* Blood Group */}
              <div className="w-full md:w-1/4">
                <Select onValueChange={(value) => setBloodGroup(value)}>
                  <SelectTrigger className="bg-gray-50 border-gray-200 focus:bg-white transition-colors rounded-xl h-14 px-4 shadow-sm font-semibold text-gray-700 w-full">
                    <SelectValue placeholder="Blood Group" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                    {bloodcat.map((e) => (
                      <SelectItem key={e} value={e} className="font-bold text-red-600 focus:bg-red-50">
                        {e}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Location Selector */}
              <div className="w-full md:w-2/4">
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
                  onClick={getBloodDonarData}
                  className="w-full md:w-auto h-14 px-8 rounded-xl bg-primary hover:bg-red-700 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-2"
                >
                  <Search className="w-5 h-5" />
                  SEARCH
                </Button>
              </div>

            </div>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex justify-end mb-4">
          <div className="bg-white p-1 rounded-lg shadow-sm border border-gray-100 flex items-center">
            <button
              onClick={() => setViewMode("LIST")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${viewMode === "LIST" ? "bg-red-50 text-red-600" : "text-gray-500 hover:text-gray-900"}`}
            >
              <ListIcon size={16} /> List
            </button>
            <button
              onClick={() => setViewMode("MAP")}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${viewMode === "MAP" ? "bg-red-50 text-red-600" : "text-gray-500 hover:text-gray-900"}`}
            >
              <MapIcon size={16} /> Map
            </button>
          </div>
        </div>

        {/* Results Data */}
        <div className="w-full min-h-[400px]">
          {viewMode === "LIST" ? (
            <BloodDoner filterData={donarData} bloodGroup={bloodGroup} />
          ) : (
            <div className="h-[600px]">
              <MapComponent
                items={(donarData || []).filter((d: any) => d.latitude && d.longitude).map((d: any) => ({
                  id: d.id,
                  type: "DONOR",
                  name: d.fullName,
                  bloodGroup: d.bloodGroup,
                  latitude: d.latitude,
                  longitude: d.longitude,
                  address: `${d.city}, ${d.district}`,
                }))}
                center={searchLat && searchLng ? [searchLat, searchLng] : [22.2587, 71.1924]}
                zoom={searchLat && searchLng ? 11 : 7}
              />
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default FindBlood;
