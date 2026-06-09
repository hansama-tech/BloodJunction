"use client";
import Image from "next/image";
import Script from "next/script";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import Link from "next/link";
import BloodList from "@/components/custom/BloodList";
import whyBlood from "../assets/whyBlood.jpg";
import { Button } from "@/components/ui/button";
import LiveRequestDonar from "@/components/custom/LiveRequestDonar";
import DonationReception from "@/components/custom/DonationReception";
import Testimonials from "@/components/custom/Testimonials";
import FAQ from "@/components/custom/FAQ";
import { ArrowRight, Activity, Users, HeartPulse, Building2, Search, Heart } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useStats } from "@/lib/useStats";

export default function Home() {
  const { t } = useLanguage();
  const { data: count } = useStats();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "name": "Blood Junction",
        "url": "https://www.bloodjunction.com",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://www.bloodjunction.com/find-blood?bloodGroup={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "Organization",
        "name": "Blood Junction",
        "url": "https://www.bloodjunction.com",
        "logo": "https://www.bloodjunction.com/icon.png",
        "description": "India's trusted blood donation platform. Find donors, locate blood banks, and request emergency blood."
      }
    ]
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden">
      <Script
        id="schema-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-grid-pattern z-0 pointer-events-none opacity-50"></div>
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-red-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute top-40 left-0 -ml-40 w-72 h-72 rounded-full bg-rose-100/50 mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>

      <main className="flex-1 flex flex-col items-center w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 z-10">

        {/* Modern Hero Section */}
        <div className="w-full text-center max-w-4xl mx-auto pt-4 pb-12 md:pt-10 md:pb-20">
          <div className="inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium bg-red-50 text-primary mb-8 border border-red-100 shadow-sm">
            <Activity className="w-4 h-4 mr-2" />
            {t('hero.donation_badge')}
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 mb-6 leading-tight">
            {t('hero.title_start')} <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-rose-400">{t('hero.title_highlight')}</span>{t('hero.title_end')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-8 md:mb-10 max-w-2xl mx-auto px-2">
            {t('hero.subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/donate-blood">
              <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold rounded-full shadow-lg hover:-translate-y-1 transition-all duration-300">
                <Heart className="mr-2 h-5 w-5" /> {t('hero.cta_donate')}
              </Button>
            </Link>
            <Link href="/request-blood">
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg font-semibold rounded-full border-2 border-gray-200 hover:border-primary hover:text-primary hover:bg-red-50 transition-all duration-300">
                <Activity className="mr-2 h-5 w-5" /> Request Blood
              </Button>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/find-blood">
              <div className="flex items-center px-5 py-2.5 bg-white border border-gray-200 rounded-full shadow-sm text-gray-700 font-medium hover:text-primary hover:border-red-200 hover:bg-red-50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group">
                <Search className="w-4 h-4 mr-2 text-gray-400 group-hover:text-primary transition-colors" /> 
                {t('hero.find_donor')}
              </div>
            </Link>
            
            <Link href="/blood-bank">
              <div className="flex items-center px-5 py-2.5 bg-white border border-gray-200 rounded-full shadow-sm text-gray-700 font-medium hover:text-primary hover:border-red-200 hover:bg-red-50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group">
                <Building2 className="w-4 h-4 mr-2 text-gray-400 group-hover:text-primary transition-colors" /> 
                {t('nav.blood_banks')}
              </div>
            </Link>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 w-full mt-6 lg:mt-10">
          {/* Main Content Column */}
          <div className="w-full lg:w-3/4 flex flex-col gap-6 lg:gap-8 order-2 lg:order-1">
            <div className="bg-white rounded-3xl soft-shadow p-5 sm:p-8 lg:p-10 border border-gray-100">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 lg:mb-8 flex items-center">
                <Users className="w-6 h-6 mr-3 text-primary" /> {t('hero.donors_dir')}
              </h2>
              <BloodList />
            </div>
            <div className="bg-white rounded-3xl soft-shadow border border-gray-100 overflow-hidden">
              <DonationReception />
            </div>
            <div className="bg-white rounded-3xl soft-shadow border border-gray-100 overflow-hidden flex flex-col md:flex-row">
              <div className="md:w-2/5 relative min-h-[300px]">
                <Image
                  className="object-cover"
                  src={whyBlood}
                  alt="Why Donate Blood"
                  fill
                />
              </div>
              <div className="md:w-3/5 p-6 sm:p-8 lg:p-10 flex flex-col justify-center bg-gradient-to-br from-white to-red-50/30">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                  Why Should You Donate Blood?
                </h2>
                <div className="w-12 h-1 bg-primary rounded-full mb-6"></div>
                <p className="text-lg text-gray-600 leading-relaxed font-light mb-8">
                  Donating blood is a critical act of compassion and solidarity
                  that directly saves lives. From emergency situations to chronic illnesses and
                  surgical procedures, donated blood plays a vital role in
                  medical treatments since there is no synthetic
                  substitute for human blood.
                </p>
                <div className="flex flex-wrap gap-4 items-center mt-auto">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="rounded-full shadow-sm hover:bg-gray-50 border-gray-200">
                        <svg className="w-4 h-4 mr-2 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                        Watch Video
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl p-0 overflow-hidden bg-black border-none rounded-2xl shadow-2xl">
                      <div className="relative w-full aspect-video bg-black flex items-center justify-center">
                        <video 
                          controls 
                          autoPlay 
                          className="w-full h-full outline-none"
                        >
                          <source src="/video.mp4" type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Link href="/donate-blood">
                    <Button className="rounded-full px-6 bg-primary hover:bg-red-700 shadow-md">
                      Become a Donor <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Added Sections */}
            <Testimonials />
            <FAQ />

          </div>
          
          {/* Sidebar Column */}
          <div className="w-full lg:w-1/4 order-1 lg:order-2">
            <LiveRequestDonar />
          </div>
        </div>

        {/* Premium Stats Footer */}
        <div className="w-full mt-12 lg:mt-24 bg-white rounded-3xl soft-shadow border border-gray-100 p-6 sm:p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-50 rounded-full blur-3xl -mx-20 -my-20"></div>
          <div className="relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-3xl font-extrabold text-gray-900 mb-4">{t('hero.impact_title')}</h2>
              <p className="text-gray-600 text-lg leading-relaxed font-light">
                {t('hero.impact_desc')}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              <div className="bg-gray-50 rounded-2xl p-4 sm:p-6 text-center border border-gray-100 hover-lift">
                <Users className="w-6 h-6 sm:w-8 sm:h-8 mx-auto text-primary mb-2 sm:mb-3" />
                <div className="text-2xl sm:text-4xl font-black text-gray-900 mb-1">{count?.totalUser || "0"}</div>
                <div className="text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">{t('hero.active_users')}</div>
              </div>

              <div className="bg-red-50 rounded-2xl p-4 sm:p-6 text-center border border-red-100 hover-lift">
                <HeartPulse className="w-6 h-6 sm:w-8 sm:h-8 mx-auto text-primary mb-2 sm:mb-3" />
                <div className="text-2xl sm:text-4xl font-black text-primary mb-1">{count?.totalBloodDonors || "0"}</div>
                <div className="text-xs sm:text-sm font-medium text-red-800/60 uppercase tracking-wider">{t('hero.reg_donors')}</div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 sm:p-6 text-center border border-gray-100 hover-lift">
                <Building2 className="w-6 h-6 sm:w-8 sm:h-8 mx-auto text-blue-600 mb-2 sm:mb-3" />
                <div className="text-2xl sm:text-4xl font-black text-gray-900 mb-1">{count?.totalApproveBloodBank || "0"}</div>
                <div className="text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">{t('nav.blood_banks')}</div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 sm:p-6 text-center border border-gray-100 hover-lift">
                <Activity className="w-6 h-6 sm:w-8 sm:h-8 mx-auto text-orange-500 mb-2 sm:mb-3" />
                <div className="text-2xl sm:text-4xl font-black text-gray-900 mb-1">{count?.totalBloodRequest || "0"}</div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-wider">{t('hero.handled_req')}</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
