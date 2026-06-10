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

import { Menu, Bell, Send } from "lucide-react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { bearerAuthHeaders } from "@/lib/client-auth";
import { Button } from "../ui/button";
import Logo from "./Logo";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";
import GlobalRequestDialog from "./GlobalRequestDialog";

const Navbar = () => {
  const router = useRouter();
  const { t } = useLanguage();
  const [tokanId, setTokanId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [globalRequestId, setGlobalRequestId] = useState<string | null>(null);
  const [canManageBloodBank, setCanManageBloodBank] = useState(false);

  const fetchNotifications = async (userId: string) => {
    if (!userId) return;
    try {
      const res = await axios.get(`/api/notifications?userId=${userId}`);
      setNotifications(res.data.notifications || []);
    } catch (e) {
      console.error(e);
    }
  };

  const markAsRead = async (id: string, link: string) => {
    try {
      await axios.post('/api/notifications/mark-read', { notificationId: id });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
      if (link) {
        setShowNotifications(false);
        if (link.includes('/?requestId=')) {
          const reqId = link.split('requestId=')[1].split('&')[0];
          setGlobalRequestId(reqId);
        } else {
          router.push(link);
        }
      }
    } catch (e) {}
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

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

  useEffect(() => {
    if (tokanId) {
      fetchNotifications(tokanId);
      const interval = setInterval(() => fetchNotifications(tokanId), 30000); // Poll every 30s
      return () => clearInterval(interval);
    }
  }, [tokanId]);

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
            <Link href="/camps" className="hover:text-primary transition-colors">Blood Camps</Link>
          </li>
          {canManageBloodBank && (
            <li>
              <Link href="/bloodbank-panel" className="hover:text-primary transition-colors text-primary font-semibold">
                {t('nav.bloodbank_panel')}
              </Link>
            </li>
          )}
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
          {/* EN + Notification + Login/Avatar — visible at md+ */}
          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitcher />

            {/* Telegram Channel Join */}
            <a href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer" title="Join Telegram Alerts">
              <Button variant="ghost" size="icon" className="relative hover:bg-blue-50 text-blue-500 rounded-full transition-colors">
                <Send className="h-5 w-5" />
              </Button>
            </a>
            
            {/* Notification Bell */}
            <div className="relative">
              <Button variant="ghost" size="icon" className="relative hover:bg-red-50 text-gray-600 rounded-full" onClick={() => setShowNotifications(!showNotifications)}>
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-red-600 rounded-full border-2 border-white shadow-sm"></span>
                )}
              </Button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 overflow-hidden flex flex-col z-50">
                  <div className="px-4 py-3 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center backdrop-blur-md">
                    <span className="font-bold text-[15px] text-gray-900">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="text-[11px] font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">{unreadCount} new</span>
                    )}
                  </div>
                  <div className="max-h-[350px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center flex flex-col items-center gap-2">
                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                          <Bell size={24} />
                        </div>
                        <span className="text-sm font-medium text-gray-400">No new notifications</span>
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => markAsRead(n.id, n.link)}
                          className={`p-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors flex gap-3 ${!n.isRead ? 'bg-red-50/30 hover:bg-red-50/50' : ''}`}
                        >
                          <div className={`mt-0.5 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${!n.isRead ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
                            <span className="text-sm">🚨</span>
                          </div>
                          <div className="flex-1">
                            <p className={`text-[13px] leading-tight mb-1 ${!n.isRead ? 'font-bold text-gray-900' : 'font-semibold text-gray-600'}`}>{n.title}</p>
                            <p className="text-[12px] text-gray-500 leading-snug line-clamp-2">{n.message}</p>
                            <p className="text-[10px] text-gray-400 mt-2 font-medium">
                              {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                          </div>
                          {!n.isRead && (
                             <div className="w-2 h-2 rounded-full bg-red-500 mt-2"></div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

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
              <SheetContent className="glass-panel w-[85vw] sm:w-[350px] p-0 flex flex-col h-full">
                <div className="p-6 pb-4 border-b border-gray-100 flex-shrink-0">
                  <SheetHeader className="text-left">
                    <SheetTitle className="flex justify-between items-center">
                      <span className="font-extrabold text-primary text-xl tracking-tight">blood<span className="text-gray-900">Junction.</span></span>
                      <div>
                        {tokanId ? (
                          <Link href="/profile" className="items-center h-fit inline-block">
                            <Avatar className="h-10 w-10 border-2 border-primary/20 shadow-sm">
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
                            <Button className="rounded-full px-5 h-9 font-semibold shadow-sm hover:shadow-md transition-all">Login</Button>
                          </Link>
                        )}
                      </div>
                    </SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 flex justify-between items-center">
                    <LanguageSwitcher />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                  <ul className="flex flex-col gap-1 text-gray-700 font-medium text-[16px]">
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 hover:text-primary rounded-xl transition-all" href="/">
                    {t('nav.home')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 hover:text-primary rounded-xl transition-all" href="/blood-bank">
                    {t('nav.blood_banks')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 hover:text-primary rounded-xl transition-all" href="/camps">
                    Blood Camps
                  </Link>
                  {canManageBloodBank && (
                    <Link
                      onClick={closeSheet}
                      className="py-3 px-4 bg-red-50/50 hover:bg-red-100 text-primary font-bold rounded-xl transition-all"
                      href="/bloodbank-panel"
                    >
                      {t('nav.bloodbank_panel')}
                    </Link>
                  )}
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 hover:text-primary rounded-xl transition-all" href="/event">
                    {t('nav.events')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 hover:text-primary rounded-xl transition-all" href="/news">
                    {t('nav.news')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 hover:text-primary rounded-xl transition-all" href="/blogs">
                    {t('nav.blogs')}
                  </Link>
                  <div className="h-[1px] bg-gray-100 my-2 mx-4"></div>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 hover:text-primary rounded-xl transition-all" href="/about">
                    {t('nav.about')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 hover:bg-red-50 hover:text-primary rounded-xl transition-all" href="/contact">
                    {t('nav.contact')}
                  </Link>
                  <Link onClick={closeSheet} className="py-3 px-4 bg-gray-50 hover:bg-red-50 hover:text-primary rounded-xl transition-all font-semibold mt-2" href="/profile">
                    {t('nav.profile')}
                  </Link>
                  <a onClick={closeSheet} className="py-4 px-4 bg-blue-50/50 hover:bg-blue-100 rounded-xl transition-all text-blue-600 font-bold mt-4 flex items-center justify-center gap-2 border border-blue-100/50" href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer">
                    <Send className="w-5 h-5" /> Join Telegram Alerts
                  </a>
                </ul>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      <GlobalRequestDialog requestId={globalRequestId} onClose={() => setGlobalRequestId(null)} />
    </nav>
  );
};

export default Navbar;
