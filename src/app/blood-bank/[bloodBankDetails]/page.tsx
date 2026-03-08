"use client";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import whyBlood from "../../../assets/whyBlood.jpg";
import { Loader, MapPin, Phone, Mail, Globe, Clock, Calendar, Share2 } from "lucide-react";
import { useParams } from "next/navigation";
import axios from "axios";
import { format } from "date-fns";

const BloodBankDetailsPage = () => {
  const qs = useParams();
  const [bloodbankId, setBloodbankId] = useState(qs.bloodBankDetails);
  const [loder, setLodar] = useState(true);
  const [bloodBankData, setBloodBankData] = useState<any>({});
  const [currentUrl, setCurrentUrl] = useState("");

  const getBloodBankData = async () => {
    try {
      const bloodData = await axios.get(
        `/api/bloodbank?bloodbankId=${bloodbankId}`
      );
      setBloodBankData(bloodData.data.data[0]);
    } catch (err) {
      console.log(err);
    } finally {
      setLodar(false);
    }
  };

  useEffect(() => {
    getBloodBankData();
    setCurrentUrl(window.location.href);
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 pb-20 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-40"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-20 w-80 h-80 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>

      <div className="relative z-10 w-full max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 mt-12 text-left">
        <div className="justify-center flex">
          {loder ? (
            <div className="bg-white rounded-3xl soft-shadow p-12 flex flex-col items-center justify-center w-full max-w-2xl border border-gray-100">
              <Loader className="animate-spin text-primary w-12 h-12 mb-4" />
              <p className="text-gray-500 font-medium">Loading bank details...</p>
            </div>
          ) : (
            <div key={bloodBankData.id} className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden w-full flex flex-col md:flex-row p-6 md:p-10 gap-10 text-left">
              <div className="relative w-full md:w-[350px] aspect-[4/5] shrink-0 rounded-[2rem] overflow-hidden shadow-xl border border-gray-100 group">
                <Image
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  src={whyBlood}
                  alt={bloodBankData.organization}
                  fill
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-8">
                  <div className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold bg-white/20 backdrop-blur-md text-white border border-white/30 mb-2">
                    VERIFIED BANK
                  </div>
                  <h2 className="text-white text-2xl font-black leading-tight">{bloodBankData.organization}</h2>
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-8 py-2">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-primary shrink-0">
                          <MapPin size={22} />
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Address</p>
                          <p className="text-gray-900 font-bold text-sm leading-relaxed">{bloodBankData.address}</p>
                          <p className="text-gray-500 text-xs mt-1">{bloodBankData.city}, {bloodBankData.district}, {bloodBankData.state} - {bloodBankData.pincode}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                          <Phone size={20} />
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Contact</p>
                          <Link href={`tel:${bloodBankData.mobileNo}`} className="text-gray-900 font-bold text-base hover:text-primary transition-colors">
                            {bloodBankData.mobileNo}
                          </Link>
                          {bloodBankData.altMobileNo && (
                            <Link href={`tel:${bloodBankData.altMobileNo}`} className="block text-gray-500 text-sm mt-1 hover:text-primary transition-colors">
                              {bloodBankData.altMobileNo}
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {bloodBankData.email && (
                        <div className="flex items-start gap-4 text-left">
                          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                            <Mail size={20} />
                          </div>
                          <div className="text-left">
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Email</p>
                            <Link className="text-gray-900 font-bold text-sm hover:text-primary transition-colors break-all" href={`mailto:${bloodBankData.email}`}>
                              {bloodBankData.email}
                            </Link>
                          </div>
                        </div>
                      )}

                      {bloodBankData.website && (
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shrink-0">
                            <Globe size={20} />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Website</p>
                            <Link href={bloodBankData.website} target="_blank" className="text-gray-900 font-bold text-sm hover:text-primary transition-colors underline decoration-green-200">
                              Official Website
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 pt-6 mt-4 border-t border-gray-50">
                    <div className="flex items-center gap-2.5 px-4 py-2 bg-gray-50 rounded-2xl border border-gray-100">
                      <Clock size={16} className="text-gray-400" />
                      <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1">Service Time</p>
                        <p className="text-xs font-bold text-gray-700">{bloodBankData.serviceTime}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 px-4 py-2 bg-gray-50 rounded-2xl border border-gray-100">
                      <Calendar size={16} className="text-gray-400" />
                      <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1">Member Since</p>
                        <p className="text-xs font-bold text-gray-700">
                          {bloodBankData.createdAt && format(new Date(bloodBankData.createdAt), "dd-MM-yyyy")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-8">
                  <Link
                    href={`whatsapp://send?text=Find blood at ${bloodBankData.organization}: ${currentUrl}`}
                    className="flex items-center justify-center w-full md:w-fit gap-3 px-8 py-4 bg-[#25D366] text-white rounded-2xl font-black text-sm shadow-xl shadow-green-500/20 hover:-translate-y-1 transition-all"
                  >
                    <Share2 size={18} /> SHARE BANK DETAILS
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default BloodBankDetailsPage;
