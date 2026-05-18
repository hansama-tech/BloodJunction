"use client";
import Image from "next/image";
import Link from "next/link";
import CustomLoader from "@/components/custom/loader";
import React, { useEffect, useState } from "react";
import whyBlood from "../../../assets/whyBlood.jpg";
import { MapPin, Phone, Mail, Globe, Clock, Calendar, Share2, Building2, ChevronRight } from "lucide-react";
import { useParams } from "next/navigation";
import axios from "axios";
import { format } from "date-fns";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";
import { bearerAuthHeaders } from "@/lib/client-auth";

type SiblingBranch = {
  id: string;
  slug?: string | null;
  organization: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  mobileNo?: string;
};

const BloodBankDetailsPage = () => {
  const qs = useParams();
  const bloodbankId = qs.bloodBankDetails as string;
  const [loder, setLodar] = useState(true);
  const [bloodBankData, setBloodBankData] = useState<any>({});
  const [siblingBranches, setSiblingBranches] = useState<SiblingBranch[]>([]);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [currentUrl, setCurrentUrl] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!bloodbankId) return;
    let cancelled = false;

    const load = async () => {
      setLodar(true);
      setLoadError(null);
      try {
        const headers = bearerAuthHeaders();
        const bloodData = await axios.get(
          `/api/bloodbank?bloodbankId=${encodeURIComponent(bloodbankId)}`,
          headers ? { headers } : undefined
        );
        if (cancelled) return;
        const bank = bloodData.data.data?.[0];
        if (!bank?.id) {
          setLoadError("Blood bank not found.");
          setBloodBankData({});
          setSiblingBranches([]);
          setOrgName(null);
          return;
        }
        setBloodBankData(bank);
        setSiblingBranches(bloodData.data.siblings ?? []);
        setOrgName(bloodData.data.organization?.name ?? null);
      } catch (err: any) {
        if (!cancelled) {
          setBloodBankData({});
          setSiblingBranches([]);
          setOrgName(null);
          setLoadError(
            err?.response?.data?.message ||
              (err?.response?.status === 404
                ? "Blood bank not found. Check the URL or run: npx prisma db push"
                : "Could not load blood bank details.")
          );
        }
      } finally {
        if (!cancelled) setLodar(false);
      }
    };

    load();
    setCurrentUrl(window.location.href);

    return () => {
      cancelled = true;
    };
  }, [bloodbankId]);

  return (
    <main className="min-h-screen bg-gray-50 pb-20 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-40"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-20 w-80 h-80 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>

      <div className="relative z-10 w-full max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 mt-12 text-left">
        <div className="justify-center flex flex-col w-full">
          {loder ? (
            <div className="min-h-[60vh] flex items-center justify-center w-full">
              <CustomLoader size={56} text="Loading Blood Bank..." />
            </div>
          ) : loadError || !bloodBankData?.id ? (
            <div className="min-h-[40vh] w-full flex flex-col items-center justify-center text-center px-6 py-16 bg-white rounded-3xl border border-gray-100 shadow-lg">
              <p className="text-xl font-black text-gray-900 mb-2">Page not available</p>
              <p className="text-sm text-gray-600 max-w-md">{loadError ?? "Blood bank not found."}</p>
              <Link
                href="/blood-bank"
                className="mt-6 inline-flex px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-red-700"
              >
                Browse blood banks
              </Link>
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

        {!loder && siblingBranches.length > 0 && (
          <section className="mt-10 w-full text-left">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="h-1.5 w-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400" />
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 rounded-2xl bg-red-50 flex items-center justify-center text-primary">
                    <Building2 size={22} />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-black text-gray-900">Other branches</h2>
                    {orgName && (
                      <p className="text-sm text-gray-500 mt-0.5">
                        Part of <span className="font-semibold text-gray-700">{orgName}</span>
                      </p>
                    )}
                  </div>
                </div>

                <ul className="space-y-3">
                  {siblingBranches.map((branch) => (
                    <li key={branch.id}>
                      <Link
                        href={bloodBankPublicPath(branch)}
                        className="group flex items-center gap-4 p-4 md:p-5 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-red-50/40 hover:border-red-100 transition-all"
                      >
                        <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-primary shrink-0 group-hover:border-red-200">
                          <MapPin size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 group-hover:text-primary transition-colors">
                            {branch.organization}
                          </p>
                          <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">{branch.address}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {[branch.city, branch.district, branch.state].filter(Boolean).join(", ")}
                            {branch.pincode ? ` - ${branch.pincode}` : ""}
                          </p>
                        </div>
                        <ChevronRight
                          size={20}
                          className="text-gray-300 group-hover:text-primary shrink-0 transition-colors"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default BloodBankDetailsPage;
