"use client";
import { usePublicText } from "@/lib/public-page-text";
import { Heart, Send } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { useLanguage } from "@/context/LanguageContext";

const Footer = () => {
  const uiText = usePublicText();
  const { t } = useLanguage();
  const pathname = usePathname();
  if (pathname === "/bloodbank-panel" || pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  return (
    <footer className="border-t border-slate-200 bg-white px-4 py-5 sm:px-6">
      <div className="bj-container mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        {/* Brand Section */}
        <div className="col-span-2 min-w-0 space-y-2 md:col-span-1">
          <Link href="/" className="font-black text-2xl tracking-tighter text-gray-900 flex items-center gap-2 group">
            <Logo size={32} className="group-hover:scale-110 transition-transform duration-300" />
            <span className="bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
              blood<span className="text-primary">Junction</span>
            </span>
          </Link>
          <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
            {t('footer.brand_desc')}
          </p>
          <div className="flex gap-4">
            <Link href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer" aria-label={uiText("Join Telegram alerts")} className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100">
              <Send size={18} />
            </Link>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-900">
            {t('footer.quick_links')}
          </h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><Link href="/about" className="hover:text-primary transition-colors">{t('footer.about')}</Link></li>
            <li><Link href="/donate-blood" className="hover:text-primary transition-colors">{t('footer.become_donor')}</Link></li>
            <li><Link href="/find-blood" className="hover:text-primary transition-colors">{t('footer.search_donors')}</Link></li>
            <li><Link href="/request-blood" className="hover:text-primary transition-colors">{uiText("Request blood")}</Link></li>
            <li><Link href="/blood-bank" className="hover:text-primary transition-colors">{t('footer.partner_banks')}</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition-colors">{t('footer.contact')}</Link></li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-slate-900">
            {uiText("Resources")}
          </h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><Link href="/blogs" className="hover:text-primary transition-colors">{uiText("Health Blogs")}</Link></li>
            <li><Link href="/news" className="hover:text-primary transition-colors">{uiText("Latest News")}</Link></li>
            <li><Link href="/event" className="hover:text-primary transition-colors">{uiText("Upcoming Events")}</Link></li>
            <li><Link href="/camps" className="hover:text-primary transition-colors">{uiText("Blood Camps")}</Link></li>
            <li><Link href="/faq" className="hover:text-primary transition-colors">{uiText("Common FAQs")}</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-primary transition-colors">{uiText("Privacy Policy")}</Link></li>
            <li><Link href="/term-of-service" className="hover:text-primary transition-colors">{uiText("Terms of Service")}</Link></li>
          </ul>
        </div>

        {/* Contact info/CTA */}
        <div className="col-span-2 md:col-span-1">
          <h3 className="mb-2 text-sm font-semibold text-slate-900">
            {t('footer.get_involved')}
          </h3>
          <div className="rounded-lg bg-rose-50 p-3 space-y-2">
            <div className="flex items-center gap-3 text-primary">
              <Heart size={20} className="fill-current" />
              <span className="font-bold text-sm">{t('footer.save_life')}</span>
            </div>
            <p className="text-xs text-red-900/60 leading-relaxed font-medium">
              {t('footer.cta_desc')}
            </p>
            <Link href="/donate-blood" className="inline-flex min-h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              {t('footer.donate_now')}
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Area */}
      <div className="bj-container flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
        <p>&copy; {new Date().getFullYear()} {uiText("BloodJunction. All rights reserved.")}</p>
        <div className="flex items-center gap-2">
          {uiText("Made with")} <Heart size={12} className="text-primary fill-current inline" /> {uiText("by")}
          <Link href="https://hansamatech.com" className="text-gray-900 font-bold hover:text-primary">Team Hansama Tech</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
