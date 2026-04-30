"use client";
import { Linkedin, Instagram, Facebook, Twitter, Heart, Mail, Phone, MapPin, Send } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Logo from "./Logo";
import { useLanguage } from "@/context/LanguageContext";

const Footer = () => {
  const { t } = useLanguage();
  return (
    <footer className="bg-white border-t border-gray-100 pt-10 md:pt-16 pb-6 md:pb-8 px-4 sm:px-8 lg:px-24 relative overflow-hidden">
      {/* Decorative gradient blur */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-64 bg-red-50/50 rounded-full blur-3xl -z-0 pointer-events-none"></div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 mb-10 md:mb-16">
        {/* Brand Section */}
        <div className="space-y-6">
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
            <Link href="#" className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all">
              <Linkedin size={18} />
            </Link>
            <Link href="#" className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all">
              <Instagram size={18} />
            </Link>
            <Link href="#" className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all">
              <Facebook size={18} />
            </Link>
            <Link href="#" className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all">
              <Twitter size={18} />
            </Link>
            <Link href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer" title="Join Telegram Alerts" className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100">
              <Send size={18} />
            </Link>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-xs">
            {t('footer.quick_links')}
          </h3>
          <ul className="space-y-4 text-sm font-medium text-gray-500">
            <li><Link href="/about" className="hover:text-primary transition-colors">{t('footer.about')}</Link></li>
            <li><Link href="/donate-blood" className="hover:text-primary transition-colors">{t('footer.become_donor')}</Link></li>
            <li><Link href="/find-blood" className="hover:text-primary transition-colors">{t('footer.search_donors')}</Link></li>
            <li><Link href="/blood-bank" className="hover:text-primary transition-colors">{t('footer.partner_banks')}</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition-colors">{t('footer.contact')}</Link></li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-xs">
            Resources
          </h3>
          <ul className="space-y-4 text-sm font-medium text-gray-500">
            <li><Link href="/blogs" className="hover:text-primary transition-colors">Health Blogs</Link></li>
            <li><Link href="/news" className="hover:text-primary transition-colors">Latest News</Link></li>
            <li><Link href="/event" className="hover:text-primary transition-colors">Upcoming Events</Link></li>
            <li><Link href="/faq" className="hover:text-primary transition-colors">Common FAQs</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
          </ul>
        </div>

        {/* Contact info/CTA */}
        <div>
          <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2 uppercase tracking-widest text-xs">
            {t('footer.get_involved')}
          </h3>
          <div className="bg-red-50 rounded-[2rem] p-6 space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Heart size={20} className="fill-current" />
              <span className="font-bold text-sm">{t('footer.save_life')}</span>
            </div>
            <p className="text-xs text-red-900/60 leading-relaxed font-medium">
              {t('footer.cta_desc')}
            </p>
            <Link href="/donate-blood" className="block w-full py-3 bg-primary text-white text-center rounded-xl text-xs font-black shadow-lg shadow-red-500/20 hover:-translate-y-0.5 transition-all">
              {t('footer.donate_now')}
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Area */}
      <div className="relative z-10 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium text-gray-400">
        <p>&copy; {new Date().getFullYear()} BloodJunction. All rights reserved.</p>
        <div className="flex items-center gap-2">
          Made with <Heart size={12} className="text-primary fill-current inline" /> by
          <Link href="https://hansamatech.com" className="text-gray-900 font-bold hover:text-primary">Team Hansama Tech</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
