"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import whyBlood from "../../../assets/whyBlood.jpg";
import { Loader, MapPin, Phone, Mail, Calendar, Send, Share2 } from "lucide-react";
import BloodDoner from "@/components/costom/BloodDoner";
import { useParams } from "next/navigation";
import axios from "axios";
import { format } from "date-fns";

const BloodDetailsPage = () => {
  const qs = useParams();
  const [donarId, setDonarId] = useState(qs.bloodDetails);
  const [loder, setLodar] = useState(true);
  const [donarData, setDonarData] = useState<any>({});
  const [relativeDonarData, setRelativeDonarData] = useState<any>();
  const [bloodGroup, setBloodGroup] = useState("");
  const [currentUrl, setCurrentUrl] = useState("");

  const getBloodDonarData = async () => {
    try {
      const bloodData = await axios.get(
        `/api/doner/livedonar?donarId=${donarId}`
      );
      setDonarData(bloodData.data.data);
      setBloodGroup(bloodData.data.data.bloodGroup);
      await relativeDonarData();
    } catch (err) {
      console.log(err);
    } finally {
      setLodar(false);
    }
  };
  useEffect(() => {
    getBloodDonarData();
    setCurrentUrl(window.location.href);
  }, []);

  useEffect(() => {
    const relativeDonarData = async () => {
      try {
        setLodar(true);
        const relativeDonarData = await axios.get(
          `/api/doner/relativedonar?bloodGroup=${encodeURIComponent(
            bloodGroup
          )}`
        );
        setRelativeDonarData(relativeDonarData.data.data);
      } catch (err) {
        console.log(err);
      } finally {
        setLodar(false);
      }
    };
    relativeDonarData();
  }, [bloodGroup]);

  return (
    <main className="min-h-screen bg-gray-50 pb-20 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-40"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-20 w-80 h-80 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>

      <div className="relative z-10 w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="justify-center flex">
          {loder ? (
            <div className="bg-white rounded-3xl soft-shadow p-12 flex flex-col items-center justify-center w-full max-w-2xl border border-gray-100">
              <Loader className="animate-spin text-primary w-12 h-12 mb-4" />
              <p className="text-gray-500 font-medium">Loading donor profile...</p>
            </div>
          ) : (
            <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden w-full max-w-3xl flex flex-col md:flex-row p-4 md:p-8 gap-8 transition-all hover:shadow-red-500/5">
              <div className="relative w-full md:w-64 h-64 shrink-0 rounded-[2rem] overflow-hidden group">
                <Image
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  src={whyBlood}
                  alt="Donor profile"
                  fill
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                <div className="absolute top-0 right-0 bg-primary text-white font-black p-5 px-7 rounded-bl-[2rem] text-3xl shadow-xl z-20">
                  {donarData?.bloodGroup}
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-6 text-left py-2">
                <div>
                  <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold bg-green-50 text-green-700 border border-green-100 mb-2">
                    ACTIVE DONOR
                  </div>
                  <h1 className="text-3xl font-black text-gray-900 leading-tight">{donarData?.fullName}</h1>
                </div>

                <div className="space-y-4 text-gray-600">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-primary shrink-0">
                      <MapPin size={20} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-0.5">Location</p>
                      <p className="text-sm font-medium leading-tight">{donarData?.city}, {donarData?.district}</p>
                      <p className="text-xs text-gray-400 mt-1">Pin {donarData?.pincode}, {donarData?.country}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Link href={`tel:${donarData?.mobileNo}`} className="flex items-center gap-3 p-3 bg-gray-900 text-white rounded-2xl hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-primary shrink-0">
                        <Phone size={16} />
                      </div>
                      <span className="font-bold text-sm tracking-tight">{donarData?.mobileNo}</span>
                    </Link>

                    {donarData.email && (
                      <Link href={`mailto:${donarData.email}`} className="flex items-center gap-3 p-3 bg-white border border-gray-100 text-gray-900 rounded-2xl hover:bg-gray-50 transition-colors shadow-sm">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                          <Mail size={16} />
                        </div>
                        <span className="font-bold text-xs truncate">{donarData.email}</span>
                      </Link>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                      <Calendar size={14} />
                      Joined {donarData?.createdAt && format(new Date(donarData?.createdAt), "dd-MM-yyyy")}
                    </div>

                    <div className="flex gap-2">
                      <Link
                        href={`sms:${donarData.mobileNo}`}
                        className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors"
                        title="Send SMS"
                      >
                        <Send size={18} />
                      </Link>
                      <Link
                        href={`whatsapp://send?text=Health Helper Donor: ${currentUrl}`}
                        className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-100 transition-colors"
                        title="Share on WhatsApp"
                      >
                        <Share2 size={18} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="mt-16 p-3">
        <h1 className="text-2xl text-center font-bold underline">
          Related Blood Doner
        </h1>
        <div className="my-10 ">
          <BloodDoner filterData={relativeDonarData} bloodGroup={bloodGroup} />
        </div>
      </div>
    </main>
  );
};

export default BloodDetailsPage;
