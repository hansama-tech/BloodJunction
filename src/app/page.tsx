"use client";
import { usePublicText } from "@/lib/public-page-text";
import Image from "next/image";
import Script from "next/script";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Link from "next/link";
import BloodList from "@/components/custom/BloodList";
import { Button } from "@/components/ui/button";
import LiveRequestDonar from "@/components/custom/LiveRequestDonar";
import DonationReception from "@/components/custom/DonationReception";
import FAQ from "@/components/custom/FAQ";
import { ArrowRight, Activity, Users, HeartPulse, Building2, Search, Heart } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useStats } from "@/lib/useStats";

const nextSteps = [
  { href: "/find-blood", title: "Find a donor", detail: "Choose a blood group or area, then call an available donor." },
  { href: "/request-blood", title: "Request Blood", detail: "Sign in, enter the hospital and units needed, then track the request from your profile." },
  { href: "/donate-blood", title: "Donate blood", detail: "Sign in and register yourself or a family member in the donor directory." },
] as const;

export default function Home() {
  const uiText = usePublicText();
  const { t } = useLanguage();
  const tr = usePublicText();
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
    <div className="bj-page">
      <Script
        id="schema-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="bj-container grid gap-3">

        <section className="bj-surface grid overflow-hidden lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="min-w-0 self-center p-4 sm:p-6">
            <h1 className="bj-title max-w-lg sm:text-4xl">
              {t('hero.title_start')} <span className="text-primary">{t('hero.title_highlight')}</span>{t('hero.title_end')}
            </h1>
            <p className="bj-description">
              {t('hero.subtitle')}
            </p>

            <div className="mt-3 flex flex-wrap gap-2 [&_a]:h-auto [&_a]:min-h-10 [&_a]:max-w-full [&_a]:whitespace-normal [&_a]:py-2 [&_svg]:shrink-0">
              <Button asChild><Link href="/request-blood"><Activity className="mr-1.5 h-4 w-4" aria-hidden="true" />{tr("Request Blood")}</Link></Button>
              <Button asChild variant="outline"><Link href="/find-blood"><Search className="mr-1.5 h-4 w-4" aria-hidden="true" />{t("hero.find_donor")}</Link></Button>
              <Button asChild variant="outline"><Link href="/blood-bank"><Building2 className="mr-1.5 h-4 w-4" aria-hidden="true" />{t("nav.blood_banks")}</Link></Button>
              <Button asChild variant="outline"><Link href="/donate-blood"><Heart className="mr-1.5 h-4 w-4" aria-hidden="true" />{t("hero.cta_donate")}</Link></Button>
            </div>
          </div>
          <div className="relative min-h-36 sm:min-h-52 lg:min-h-[16rem]">
            <Image src="/images/donation-centre.jpg" fill priority alt="" className="object-cover object-[center_39%]" sizes="(min-width: 1200px) 520px, (min-width: 1024px) 45vw, 100vw" />
          </div>
        </section>

        <LiveRequestDonar />
        <div className="bj-card">
          <h2 className="bj-section-title mb-3 flex items-center">
            <Users className="w-6 h-6 mr-3 text-primary" /> {t('hero.donors_dir')}
          </h2>
          <BloodList />
        </div>
        <section className="bj-card" aria-labelledby="next-steps-heading">
          <h2 id="next-steps-heading" className="bj-section-title mb-2">{tr("What would you like to do?")}</h2>
          <ul className="grid gap-2 sm:grid-cols-3">
            {nextSteps.map(({ href, title, detail }) => (
              <li key={href}>
                <Link href={href} className="block h-full rounded-lg border border-slate-200 p-2.5 hover:border-rose-200 hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  <span className="flex items-center justify-between gap-2 text-sm font-semibold text-primary">{tr(title)}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></span>
                  <span className="mt-1 block text-sm text-slate-600">{tr(detail)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <div className="bj-surface overflow-hidden">
          <DonationReception />
        </div>
        <div className="bj-card">
          <h2 className="bj-section-title">
            {uiText("Why Should You Donate Blood?")}
          </h2>
          <p className="bj-description mb-3">
            {uiText("Donating blood is a critical act of compassion and solidarity that directly saves lives. From emergency situations to chronic illnesses and surgical procedures, donated blood plays a vital role in medical treatments since there is no synthetic substitute for human blood.")}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <svg className="w-4 h-4 mr-2 fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                  {uiText("Watch Video")}
                </Button>
              </DialogTrigger>
              <DialogContent aria-describedby={undefined} className="max-w-3xl overflow-hidden border-none bg-black p-0 sm:p-0 [&>button]:bg-slate-950/80 [&>button]:p-1.5 [&>button]:text-white">
                <DialogTitle className="sr-only">{uiText("Blood donation video")}</DialogTitle>
                <div className="relative w-full aspect-video bg-black flex items-center justify-center">
                  <video
                    controls
                    autoPlay
                    className="w-full h-full outline-none"
                  >
                    <source src="/video.mp4" type="video/mp4" />
                    {uiText("Your browser does not support the video tag.")}
                  </video>
                </div>
              </DialogContent>
            </Dialog>

            <Button asChild>
              <Link href="/donate-blood">
                {uiText("Become a Donor")} <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
        <FAQ />

        {/* Premium Stats Footer */}
        <div className="bj-card">
          <div className="relative z-10">
            <div className="mb-3">
              <h2 className="bj-section-title">{t('hero.impact_title')}</h2>
              <p className="bj-description">
                {t('hero.impact_desc')}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <Users className="h-4 w-4 text-primary mb-2 sm:mb-3" />
                <div className="text-xl font-semibold text-gray-900 mb-1">{count?.totalUser ?? "—"}</div>
                <div className="text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">{t('hero.active_users')}</div>
              </div>

              <div className="rounded-lg border border-rose-100 bg-rose-50 p-3">
                <HeartPulse className="h-4 w-4 text-primary mb-2 sm:mb-3" />
                <div className="text-xl font-semibold text-primary mb-1">{count?.totalBloodDonors ?? "—"}</div>
                <div className="text-xs sm:text-sm font-medium text-red-800/60 uppercase tracking-wider">{t('hero.reg_donors')}</div>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <Building2 className="h-4 w-4 text-blue-600 mb-2 sm:mb-3" />
                <div className="text-xl font-semibold text-gray-900 mb-1">{count?.totalApproveBloodBank ?? "—"}</div>
                <div className="text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">{t('nav.blood_banks')}</div>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                <Activity className="h-4 w-4 text-orange-500 mb-2 sm:mb-3" />
                <div className="text-xl font-semibold text-gray-900 mb-1">{count?.totalBloodRequest ?? "—"}</div>
                <div className="text-sm font-medium text-gray-500 uppercase tracking-wider">{uiText("Blood requests")}</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
