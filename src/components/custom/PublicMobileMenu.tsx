"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, ArrowRight, BookOpen, Building2, CalendarDays, CalendarHeart,
  ChevronRight, Heart, Home, Info, Menu, MessageCircle, Newspaper, Search, Send, UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLanguage } from "@/context/LanguageContext";
import { usePublicText } from "@/lib/public-page-text";
import { cn } from "@/lib/utils";
import LanguageSwitcher from "./LanguageSwitcher";

type MobileMenuProps = {
  signedIn: boolean;
  canManageBloodBank: boolean;
};

export default function PublicMobileMenu({ signedIn, canManageBloodBank }: MobileMenuProps) {
  const pathname = usePathname();
  const text = usePublicText();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const current = (href: string) =>
    pathname === href || (href !== "/" && pathname?.startsWith(href + "/")) ? "page" : undefined;

  const services = [
    { href: "/", label: t("nav.home"), icon: Home },
    { href: "/blood-bank", label: t("nav.blood_banks"), icon: Building2 },
    { href: "/donate-blood", label: text("Donate blood"), icon: Heart },
    { href: "/camps", label: text("Blood Camps"), icon: CalendarHeart },
    ...(canManageBloodBank ? [{ href: "/bloodbank-panel", label: t("nav.bloodbank_panel"), icon: Building2 }] : []),
  ];
  const resources = [
    { href: "/event", label: t("nav.events"), icon: CalendarDays },
    { href: "/news", label: t("nav.news"), icon: Newspaper },
    { href: "/blogs", label: t("nav.blogs"), icon: BookOpen },
    { href: "/about", label: t("nav.about"), icon: Info },
    { href: "/contact", label: t("nav.contact"), icon: MessageCircle },
  ];
  const rowClass = "flex min-h-10 min-w-0 items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary aria-[current=page]:bg-rose-50 aria-[current=page]:font-semibold aria-[current=page]:text-primary";
  const accountHref = signedIn ? "/profile" : "/login";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" aria-label={text("Open navigation")} className="h-10 w-10 shrink-0 rounded-lg border-slate-200 bg-white text-slate-800 lg:hidden">
          <Menu className="h-5 w-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        className="flex h-dvh w-[calc(100vw_-_1.25rem)] max-w-[23rem] flex-col gap-0 overflow-hidden border-slate-200 bg-white p-0 sm:max-w-[23rem]"
        overlayClassName="bg-slate-950/45"
        closeClassName="right-3 top-2 grid h-10 w-10 place-items-center rounded-md text-slate-700 opacity-100 hover:bg-slate-100 data-[state=open]:bg-transparent [&_svg]:h-5 [&_svg]:w-5"
        aria-describedby={undefined}
      >
        <div className="flex min-h-14 shrink-0 items-center justify-between gap-1 border-b border-slate-200 pl-3 pr-[3.25rem] sm:pl-4">
          <SheetTitle className="flex min-w-0 items-center gap-1 text-base font-extrabold tracking-tight text-slate-950">
            <span>Blood<span className="text-primary">Junction</span></span>
          </SheetTitle>
          <LanguageSwitcher />
        </div>

        <nav aria-label={text("Site menu")} className="min-h-0 flex-1 overscroll-contain overflow-y-auto px-3 py-3 sm:px-4">
          <div className="mb-2 grid grid-cols-2 gap-2">
            <Link href="/request-blood" onClick={close} aria-current={current("/request-blood")} className="flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-2 py-2 text-center text-xs font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-[current=page]:ring-2 aria-[current=page]:ring-primary aria-[current=page]:ring-offset-1">
              <Activity className="h-4 w-4 shrink-0" aria-hidden="true" />{text("Request blood")}
            </Link>
            <Link href="/find-blood" onClick={close} aria-current={current("/find-blood")} className="flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2 py-2 text-center text-xs font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary aria-[current=page]:border-rose-200 aria-[current=page]:bg-rose-50 aria-[current=page]:text-primary">
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />{text("Find donors")}
            </Link>
          </div>
          <ul className="space-y-0.5">
            {services.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} onClick={close} aria-current={current(href)} className={rowClass}>
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 break-words">{label}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 border-t border-slate-200 pt-2">
            <p className="px-2 pb-1 text-xs font-semibold text-slate-500">{text("Resources")}</p>
            <ul className="grid grid-cols-2 gap-x-1 gap-y-0.5">
              {resources.map(({ href, label, icon: Icon }) => (
                <li key={href} className="min-w-0">
                  <Link href={href} onClick={close} aria-current={current(href)} className={rowClass}>
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 break-words">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-slate-50 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-4">
          <Link href={accountHref} onClick={close} aria-current={current(accountHref)} className={cn(rowClass, "min-h-11 flex-1 border border-slate-200 bg-white px-3")}>
            <UserRound className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1 break-words">{signedIn ? t("nav.profile") : t("nav.login")}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
          <Button asChild variant="outline" size="icon" className="h-11 w-11 shrink-0 bg-white text-slate-700">
            <a href="https://t.me/bloodjunctionalerts" target="_blank" rel="noopener noreferrer" onClick={close} aria-label={text("Join Telegram Alerts")}>
              <Send className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
