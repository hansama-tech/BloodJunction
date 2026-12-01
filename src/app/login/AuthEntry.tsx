"use client";

import Link from "next/link";
import { Activity, ArrowUpRight, Building2, HeartPulse, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Login from "@/components/custom/Login";
import Register from "@/components/custom/Register";
import { usePublicText } from "@/lib/public-page-text";
import { safeNextPath } from "@/lib/client-auth";

export default function AuthEntry() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [registrationEmail, setRegistrationEmail] = useState("");
  const params = useSearchParams();
  const next = safeNextPath(params.get("next")) ?? (params.get("session") === "needed" ? "/bloodbank-panel" : null);
  const forPanel = next?.split(/[?#]/)[0] === "/bloodbank-panel";
  const text = usePublicText();

  return (
    <article className="grid w-full max-w-[880px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_60px_-35px_rgba(15,23,42,0.35)] md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
      <aside className="relative hidden overflow-hidden bg-[#491224] px-7 py-7 text-white md:flex md:flex-col md:justify-between lg:px-8">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_95%_0%,#a33653,transparent_65%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-10 h-64 w-64 rounded-full border border-white/15" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 top-16 h-52 w-52 rounded-full border border-white/15" />
        <div className="relative">
          <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl border border-white/20 bg-white/10">
            {forPanel ? <Building2 className="h-5 w-5" aria-hidden="true" /> : <HeartPulse className="h-5 w-5" aria-hidden="true" />}
          </div>
          <h2 className="max-w-[14ch] text-3xl font-semibold leading-[1.13] tracking-tight">
            {text(forPanel ? "Blood Bank Panel" : "Your BloodJunction account")}
          </h2>
          <p className="mt-3 max-w-64 text-sm leading-relaxed text-rose-50/85">
            {text(forPanel ? "Use an account with access to your blood bank branch." : "Manage your donor profile, blood requests, and submissions.")}
          </p>
        </div>
        <div className="relative mt-6 border-t border-white/20 pt-3">
          <p className="mb-1.5 text-xs font-semibold text-rose-100">{text("Browse without signing in")}</p>
          {[{ path: "/find-blood", label: "Find a donor", icon: Search }, { path: "/blood-bank", label: "Find a blood bank", icon: Activity }].map(({ path, label, icon: Icon }) => (
            <Link key={path} href={path} className="group flex items-center gap-2 rounded-md py-2 text-sm font-medium text-white hover:text-rose-200 focus-visible:outline focus-visible:outline-white">
              <Icon className="h-4 w-4 shrink-0 text-rose-200" aria-hidden="true" />
              <span className="flex-1">{text(label)}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-rose-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </aside>

      <Tabs value={tab} onValueChange={(value) => setTab(value === "register" ? "register" : "login")} className="min-w-0 px-4 py-4 sm:p-6 md:p-7 lg:p-8">
        <TabsList aria-label={text("Account access")} className="grid h-auto min-h-11 w-full grid-cols-2 rounded-lg bg-slate-100 p-1">
          <TabsTrigger value="login" className="min-h-9 whitespace-normal rounded-md px-2 py-1.5 data-[state=active]:text-primary">{text("Sign in")}</TabsTrigger>
          <TabsTrigger value="register" className="min-h-9 whitespace-normal rounded-md px-2 py-1.5 data-[state=active]:text-primary">{text("Register")}</TabsTrigger>
        </TabsList>
        <TabsContent value="login" className="mt-4 sm:mt-5">
          <Login next={next} forPanel={forPanel} sessionNeeded={params.get("session") === "needed"} registrationEmail={registrationEmail} />
        </TabsContent>
        <TabsContent value="register" className="mt-4 sm:mt-5">
          <Register onRegistered={(email) => { setRegistrationEmail(email); setTab("login"); }} />
        </TabsContent>
      </Tabs>
    </article>
  );
}
