import Image from "next/image";
import React, { useMemo, useState } from "react";
import whyBlood from "../../assets/whyBlood.jpg";
import Link from "next/link";
import { format } from "date-fns";
import { PlusCircle, Heart, Trophy, CheckCircle } from "lucide-react";
import { Button } from "../ui/button";
import axios from "axios";
import { bearerAuthHeaders } from "@/lib/client-auth";
import { toast } from "../ui/use-toast";

const ProBloodDonar = (props: any) => {
  const [bloodDonarData, setBloodDonartData] = useState(props.donors);
  const [loading, setLoading] = useState(false);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  const currentAvailability: boolean | null = useMemo(() => {
    if (!bloodDonarData || bloodDonarData.length === 0) return null;
    const value = bloodDonarData[0]?.isAvailable;
    return typeof value === "boolean" ? value : true;
  }, [bloodDonarData]);

  const handleLogDonation = async () => {
    setLoading(true);
    try {
      const response = await axios.post("/api/user/donation", { userId: props.id });
      if (response.data.success) {
        toast({
          title: "Life Saved! ❤️",
          description: response.data.message,
        });
        // Refresh the page to show new badges/level (simpler than complex state lift for now)
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (error) {
       toast({
        title: "Error",
        description: "Failed to log donation.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async () => {
    if (!props?.id || currentAvailability === null) return;
    setAvailabilityLoading(true);
    try {
      const nextValue = !currentAvailability;
      const headers = bearerAuthHeaders();
      if (!headers) throw new Error("Not signed in");
      const res = await axios.patch(
        "/api/doner/availability",
        {
          userId: props.id,
          isAvailable: nextValue,
        },
        { headers }
      );

      if (!res.data?.success) {
        throw new Error("Failed to update availability");
      }

      setBloodDonartData((prev: any) =>
        Array.isArray(prev) ? prev.map((d: any) => ({ ...d, isAvailable: nextValue })) : prev
      );

      toast({
        title: "Updated",
        description: nextValue
          ? "You are now marked as Available for blood donation requests."
          : "You are now marked as Not Available for blood donation requests.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update availability.",
        variant: "destructive",
      });
    } finally {
      setAvailabilityLoading(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100 flex-wrap gap-4">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Your Blood Donations</h2>

        <div className="flex items-center gap-3 flex-wrap">
          {currentAvailability !== null && (
            <Button
              onClick={handleToggleAvailability}
              disabled={availabilityLoading}
              variant="outline"
              className={`rounded-xl border-gray-200 bg-white font-bold h-11 px-5 ${
                currentAvailability
                  ? "text-emerald-700 hover:bg-emerald-50"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              {availabilityLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300/60 border-t-gray-700" />
              ) : (
                <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-current" />
              )}
              {currentAvailability ? "AVAILABLE" : "NOT AVAILABLE"}
            </Button>
          )}

          <Button
            onClick={handleLogDonation}
            disabled={loading}
            className="rounded-xl bg-primary hover:bg-red-700 text-white font-bold gap-2 shadow-lg shadow-red-200 hover:-translate-y-1 transition-all h-11 px-6"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
            ) : (
              <PlusCircle size={18} />
            )}
            LOG A NEW DONATION
          </Button>
        </div>
      </div>

      {bloodDonarData?.length == 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 text-center bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <div className="w-16 h-16 bg-red-50 text-primary rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Donations Found</h3>
          <p className="text-gray-500">You haven&apos;t registered any blood donations yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {bloodDonarData?.map((e: any, idx: number) => (
            <div
              key={e.id}
              className="bg-white rounded-2xl border border-gray-100 soft-shadow hover-lift overflow-hidden flex flex-col sm:flex-row relative"
            >
              <div className="bg-primary text-white font-black text-lg px-4 py-2 absolute right-0 top-0 rounded-bl-2xl z-10 shadow-sm">
                {e.bloodGroup}
              </div>

              <div className="w-full sm:w-2/5 h-48 sm:h-auto relative bg-gray-100">
                <Image
                  className="object-cover"
                  src={whyBlood}
                  alt="Blood Donation"
                  fill
                />
              </div>

              <div className="p-6 flex flex-col gap-3 flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-1">
                  {idx + 1}. {e.fullName}
                </h3>

                <div className="grid grid-cols-2 gap-y-2 text-sm text-gray-600">
                  <div><span className="font-semibold text-gray-800">Gender:</span> {e.gender}</div>
                  <div><span className="font-semibold text-gray-800">Weight:</span> {e.weight}kg</div>
                </div>

                <div className="flex items-start gap-2 text-sm text-gray-600 mt-2">
                  <span className="text-primary mt-0.5">📍</span>
                  <p className="leading-tight">
                    <span className="font-medium text-gray-800">{e.village}</span><br />
                    {e.city}, {e.district}<br />
                    {e.state} - {e.pincode}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-primary">☎️</span>
                  <span>{e.mobileNo}</span>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-1 gap-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Added Date:</span>
                    <span className="font-medium text-gray-900">{format(new Date(e.createdAt), "dd-MM-yyyy")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Last Donation:</span>
                    <span className="font-medium text-primary">{e.lastDonationDate || "N/A"}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProBloodDonar;
