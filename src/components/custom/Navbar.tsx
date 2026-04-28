"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar";
import Cookies from "js-cookie";

import { Menu } from "lucide-react";
import { Button } from "../ui/button";
import Logo from "./Logo";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

const Navbar = () => {
  const { t } = useLanguage();
  const [tokanId, setTokanId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [sheetOpen, setSheetOpen] = useState(false);

  const closeSheet = () => setSheetOpen(false);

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

  return (
    <nav className="sticky top-0 z-50 glass-nav transition-all duration-300">
      <div className="flex px-4 sm:px-8 lg:px-24 justify-between border-b border-gray-100/50 py-4 items-center">
        <Link href="/" className="font-extrabold text-primary text-2xl tracking-tight flex items-center gap-2 group">
          <Logo size={36} className="group-hover:scale-110 transition-transform duration-300" />
          <span className="bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
            blood<span className="text-primary">Junction</span>
          </span>
        </Link>
        <ul className="hidden lg:flex gap-6 text-gray-700 font-medium text-[15px] items-center">
          <li>
            <Link href="/" className="hover:text-primary transition-colors">{t('nav.home')}</Link>
          </li>
          <li>
            <Link href="/blood-bank" className="hover:text-primary transition-colors">{t('nav.blood_banks')}</Link>
          </li>
          <li>
            <Link href="/event" className="hover:text-primary transition-colors">{t('nav.events')}</Link>
          </li>
          <li>
            <Link href="/news" className="hover:text-primary transition-colors">{t('nav.news')}</Link>
          </li>
          <li>
            <Link href="/blogs" className="hover:text-primary transition-colors">{t('nav.blogs')}</Link>
          </li>

          <Menubar className="border-none bg-transparent m-0 p-0 shadow-none">
            <MenubarMenu>
              <MenubarTrigger className="cursor-pointer hover:text-primary transition-colors data-[state=open]:text-primary data-[state=open]:bg-transparent">{t('nav.more')}</MenubarTrigger>
              <MenubarContent className="min-w-[120px] rounded-xl glass-panel border-gray-100">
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
        </ul>

        {/* Right-side group: always stays on the right together */}
        <div className="flex items-center gap-2">
          {/* EN + Login/Avatar — visible at md+ */}
          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitcher />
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

          {/* Hamburger — visible below lg */}
          <div className="block lg:hidden">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:bg-red-50 text-gray-700">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent className="glass-panel w-[80vw] sm:w-[350px]">
                <SheetHeader className="text-left pb-6 border-b border-gray-100">
                  <SheetTitle className="flex justify-between items-center mt-4">
                    <span className="font-extrabold text-primary text-xl">bloodJunction.</span>
                    <div>
                      {tokanId ? (
                        <Link href="/profile" className="items-center h-fit inline-block">
                          <Avatar className="h-10 w-10 border-2 border-primary/20">
                            {userName ? (
                              <AvatarFallback className="bg-red-50 text-primary font-bold">
                                {getInitials(userName)}
                              </AvatarFallback>
                            ) : (
                              <AvatarFallback className="bg-red-50 text-primary font-bold">BJ</AvatarFallback>
                            )}
                          </Avatar>
                        </Link>
                      ) : (
                        <Link href="/login">
                          <Button className="rounded-full px-5 h-9 font-semibold">Login</Button>
                        </Link>
                      )}
                    </div>
                  </SheetTitle>
                </SheetHeader>

                <div className="mt-6 flex justify-between items-center px-4">
                  <LanguageSwitcher />
                </div>

                <ul className="flex flex-col gap-2 mt-4 text-gray-800 font-medium text-lg">
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 rounded-xl transition-colors" href="/">
                    {t('nav.home')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 rounded-xl transition-colors" href="/blood-bank">
                    {t('nav.blood_banks')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 rounded-xl transition-colors" href="/event">
                    {t('nav.events')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 rounded-xl transition-colors" href="/news">
                    {t('nav.news')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 rounded-xl transition-colors" href="/blogs">
                    {t('nav.blogs')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 rounded-xl transition-colors" href="/about">
                    {t('nav.about')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 rounded-xl transition-colors" href="/contact">
                    {t('nav.contact')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 rounded-xl transition-colors text-primary font-bold mt-2" href="/profile">
                    {t('nav.profile')}
                  </Link>
                </ul>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
