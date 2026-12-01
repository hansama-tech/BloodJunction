"use client";
import { usePublicText } from "@/lib/public-page-text";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import Cookies from "js-cookie";

import { Send } from "lucide-react";
import axios from "axios";
import { bearerAuthHeaders } from "@/lib/client-auth";
import { Button } from "../ui/button";
import Logo from "./Logo";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";
import NotificationMenu from "./NotificationMenu";
import PublicMobileMenu from "./PublicMobileMenu";

const Navbar = () => {
  const uiText = usePublicText();
  const { t } = useLanguage();
  const [tokanId, setTokanId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [canManageBloodBank, setCanManageBloodBank] = useState(false);


  const getInitials = (name: string) => {
    if (!name) return "";
    const nameParts = name.split(" ");
    const initials = nameParts
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
    return initials;
  };

  useEffect(() => {
    const tokanid = Cookies.get("userID");
    setTokanId(tokanid || null);
    const userName = Cookies.get("userName");
    setUserName(userName || "");
  }, []);

  useEffect(() => {
    if (!tokanId) {
      setCanManageBloodBank(false);
      return;
    }
    const headers = bearerAuthHeaders();
    if (!headers) {
      setCanManageBloodBank(false);
      return;
    }
    let cancelled = false;
    axios
      .get("/api/bloodbank/accessible", { headers })
      .then((res) => {
        if (!cancelled) setCanManageBloodBank((res.data?.data?.length ?? 0) > 0);
      })
      .catch(() => {
        if (!cancelled) setCanManageBloodBank(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tokanId]);

  return (
    <nav className="sticky top-0 z-50 glass-nav transition-all duration-300">
      <div className="mx-auto flex max-w-[1440px] justify-between gap-3 border-b border-gray-100/50 px-4 py-3 sm:px-6 2xl:px-10 items-center">
        <Link href="/" className="font-extrabold text-primary text-2xl tracking-tight flex items-center gap-2 group">
          <Logo size={36} className="group-hover:scale-110 transition-transform duration-300" />
          <span className="bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
            blood<span className="text-primary">Junction</span>
          </span>
        </Link>
        <ul className="hidden lg:flex gap-3 xl:gap-5 text-gray-700 font-medium text-sm items-center">
          <li>
            <Link href="/find-blood" className="hover:text-primary transition-colors">{uiText("Find donors")}</Link>
          </li>
          <li>
            <Link href="/request-blood" className="hover:text-primary transition-colors">{uiText("Request blood")}</Link>
          </li>
          <li>
            <Link href="/" className="hover:text-primary transition-colors">{t('nav.home')}</Link>
          </li>
          <li>
            <Link href="/blood-bank" className="hover:text-primary transition-colors">{t('nav.blood_banks')}</Link>
          </li>
          <li>
            <Link href="/camps" className="hover:text-primary transition-colors">{uiText("Blood Camps")}</Link>
          </li>
          {canManageBloodBank && (
            <li>
              <Link href="/bloodbank-panel" className="hover:text-primary transition-colors text-primary font-semibold">
                {t('nav.bloodbank_panel')}
              </Link>
            </li>
          )}
          <li>
          <Menubar className="border-none bg-transparent m-0 p-0 shadow-none">
            <MenubarMenu>
              <MenubarTrigger className="cursor-pointer hover:text-primary transition-colors data-[state=open]:text-primary data-[state=open]:bg-transparent">{t('nav.more')}</MenubarTrigger>
              <MenubarContent className="min-w-[120px] rounded-xl glass-panel border-gray-100">
                <MenubarItem asChild><Link href="/donate-blood">{uiText("Donate blood")}</Link></MenubarItem>
                <MenubarItem asChild><Link href="/event">{t('nav.events')}</Link></MenubarItem>
                <MenubarItem asChild><Link href="/news">{t('nav.news')}</Link></MenubarItem>
                <MenubarItem asChild><Link href="/blogs">{t('nav.blogs')}</Link></MenubarItem>
                <MenubarItem className="cursor-pointer hover:bg-red-50 rounded-md">
                  <Link href="/about" className="w-full">
                    {t('nav.about')}
                  </Link>
                </MenubarItem>
                <MenubarItem className="cursor-pointer hover:bg-red-50 rounded-md">
                  <Link href="/contact" className="w-full">
                    {t('nav.contact')}
                  </Link>
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
          </li>
        </ul>

        {/* Right-side group: always stays on the right together */}
        <div className="flex items-center gap-2">
          {/* EN + Notification + Login/Avatar — visible at md+ */}
          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitcher />

            {/* Telegram Channel Join */}
            <a href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer" title={uiText("Join Telegram Alerts")}>
              <Button variant="ghost" size="icon" className="relative hover:bg-blue-50 text-blue-500 rounded-full transition-colors">
                <Send className="h-5 w-5" />
              </Button>
            </a>
            
            <NotificationMenu enabled={Boolean(tokanId)} />

            <div className="h-6 w-[1px] bg-gray-100 mx-1"></div>
            {tokanId ? (
              <Link href="/profile" className="items-center h-fit hover-lift inline-block">
                <Avatar className="h-10 w-10 border-2 border-primary/20 bg-red-50">
                  {userName ? (
                    <AvatarFallback className="bg-red-50 text-primary font-bold">{getInitials(userName)}</AvatarFallback>
                  ) : (
                    <AvatarFallback className="bg-red-50 text-primary font-bold">BJ</AvatarFallback>
                  )}
                </Avatar>
              </Link>
            ) : (
              <Link href="/login">
                <Button className="rounded-full px-6 font-semibold shadow-md hover:shadow-lg transition-all">{t('nav.login')}</Button>
              </Link>
            )}
          </div>

          <PublicMobileMenu signedIn={Boolean(tokanId)} canManageBloodBank={canManageBloodBank} />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
