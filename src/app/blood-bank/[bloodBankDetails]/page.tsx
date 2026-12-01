"use client";
import { usePublicText } from "@/lib/public-page-text";
import Link from "next/link";
import CustomLoader from "@/components/custom/loader";
import React, { useEffect, useState } from "react";
import { MapPin, Phone, Mail, Globe, Clock, Calendar, Share2, Building2, ChevronRight } from "lucide-react";
import { useParams } from "next/navigation";
import axios from "axios";
import { format } from "date-fns";
import { bloodBankPublicPath } from "@/lib/bloodbank-slug";
import { bearerAuthHeaders } from "@/lib/client-auth";
import { BankStockSummary } from "@/components/custom/AllBloodBank";
import { phoneLink, publicWebsite, whatsAppShare } from "@/lib/public-directory";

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
  const uiText = usePublicText();
  const qs = useParams();
  const bloodbankId = qs.bloodBankDetails as string;
  const [loder, setLodar] = useState(true);
  const [bloodBankData, setBloodBankData] = useState<any>({});
  const [siblingBranches, setSiblingBranches] = useState<SiblingBranch[]>([]);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [currentUrl, setCurrentUrl] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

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
                ? "Blood bank not found."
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
  }, [bloodbankId, attempt]);

  const website = publicWebsite(bloodBankData.website);
  const phone = phoneLink(bloodBankData.mobileNo);

  return (
    <main className="bj-page">
      <div className="bj-container text-left">
        <div className="justify-center flex flex-col w-full">
          {loder ? (
            <div className="bj-empty flex items-center justify-center">
              <CustomLoader size={56} text={uiText("Loading Blood Bank...")} />
            </div>
          ) : loadError || !bloodBankData?.id ? (
            <div className="bj-empty flex flex-col items-center gap-2">
              <p className="text-xl font-black text-gray-900 mb-2">{uiText("Page not available")}</p>
              <p className="text-sm text-gray-600 max-w-md">{uiText(loadError ?? "Blood bank not found.")}</p>
              <button type="button" className="mt-3 text-sm font-semibold text-primary underline" onClick={() => setAttempt((value) => value + 1)}>{uiText("Try again")}</button>
              <Link
                href="/blood-bank"
                className="inline-flex min-h-9 items-center rounded-md bg-primary px-3 font-medium text-primary-foreground hover:bg-primary/90"
              >
                {uiText("Browse blood banks")}
              </Link>
            </div>
          ) : (
            <div key={bloodBankData.id} className="bj-card flex w-full min-w-0 flex-col gap-4 text-left">
              <div className="flex min-w-0 items-start gap-3 border-b border-slate-200 pb-3">
                <Building2 className="h-10 w-10 shrink-0 rounded-lg bg-rose-50 p-2 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-600">{uiText("Listed blood bank")}</p>
                  <h1 className="bj-title">{bloodBankData.organization}</h1>
                </div>
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-primary shrink-0">
                          <MapPin size={22} />
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{uiText("Address")}</p>
                          <p className="text-gray-900 font-bold text-sm leading-relaxed">{bloodBankData.address}</p>
                          <p className="text-gray-500 text-xs mt-1">{bloodBankData.city}, {bloodBankData.district}, {bloodBankData.state} - {bloodBankData.pincode}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                          <Phone size={20} />
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{uiText("Contact")}</p>
                          {phone && <Link href={phone} className="text-gray-900 font-bold text-base hover:text-primary transition-colors">
                            {bloodBankData.mobileNo}
                          </Link>}
                          {phoneLink(bloodBankData.altMobileNo) && (
                            <Link href={phoneLink(bloodBankData.altMobileNo)!} className="block text-gray-500 text-sm mt-1 hover:text-primary transition-colors">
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
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{uiText("Email")}</p>
                            <Link className="text-gray-900 font-bold text-sm hover:text-primary transition-colors break-all" href={`mailto:${bloodBankData.email}`}>
                              {bloodBankData.email}
                            </Link>
                          </div>
                        </div>
                      )}

                      {website && (
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shrink-0">
                            <Globe size={20} />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{uiText("Website")}</p>
                            <Link href={website} target="_blank" rel="noopener noreferrer" className="text-gray-900 font-bold text-sm hover:text-primary transition-colors underline decoration-green-200">
                              {uiText("Official Website")}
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
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1">{uiText("Service Time")}</p>
                        <p className="text-xs font-bold text-gray-700">{bloodBankData.serviceTime || uiText("Hours not listed")}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 px-4 py-2 bg-gray-50 rounded-2xl border border-gray-100">
                      <Calendar size={16} className="text-gray-400" />
                      <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1">{uiText("Member Since")}</p>
                        <p className="text-xs font-bold text-gray-700">
                          {bloodBankData.createdAt && format(new Date(bloodBankData.createdAt), "dd-MM-yyyy")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-auto">
                  {bloodBankData.effectiveStock && <BankStockSummary bank={bloodBankData} />}
                  <p className="mb-3 text-sm text-slate-600">{uiText("Call the branch to confirm availability before travelling.")}</p>
                  <Link
                    href={whatsAppShare(`Find blood at ${bloodBankData.organization}: ${currentUrl}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-full md:w-fit gap-3 px-8 py-4 bg-[#25D366] text-white rounded-2xl font-black text-sm shadow-xl shadow-green-500/20 hover:-translate-y-1 transition-all"
                  >
                    <Share2 size={18} /> {uiText("SHARE BANK DETAILS")}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {!loder && siblingBranches.length > 0 && (
          <section className="mt-10 w-full text-left">
            <div className="bj-surface overflow-hidden">
              <div className="h-1.5 w-full bg-gradient-to-r from-red-600 via-rose-500 to-orange-400" />
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-11 h-11 rounded-2xl bg-red-50 flex items-center justify-center text-primary">
                    <Building2 size={22} />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-black text-gray-900">{uiText("Other branches")}</h2>
                    {orgName && (
                      <p className="text-sm text-gray-500 mt-0.5">
                        {uiText("Part of")} <span className="font-semibold text-gray-700">{orgName}</span>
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
