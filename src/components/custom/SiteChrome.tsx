"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/custom/Navbar";
import Footer from "@/components/custom/Footer";

function useWorkspaceChrome() {
  const pathname = usePathname();
  return ["/login", "/admin", "/bloodbank-panel"].some(
    (route) => pathname === route || pathname?.startsWith(route + "/")
  );
}

export function SiteHeader() {
  return useWorkspaceChrome() ? null : <Navbar />;
}

export function SiteFooter() {
  return useWorkspaceChrome() ? null : <Footer />;
}
