import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/custom/Navbar";
import { Toast } from "@/components/ui/toast";
import { Toaster } from "@/components/ui/toaster";
import Footer from "@/components/custom/Footer";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: {
    default: "Blood Junction | Save Lives",
    template: "Blood Junction | %s",
  },
  description: "A premium blood donation platform. Donate, find, and request blood across multiple blood banks.",
  icons: {
    icon: "/favicon.png",
    apple: "/icon.png",
  },
  manifest: "/manifest.json",
  themeColor: "#ef4444",
};

import { LanguageProvider } from "@/context/LanguageContext";
import PwaRegistrar from "@/components/custom/PwaRegistrar";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/app/api/uploadthing/core";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plusJakartaSans.className} antialiased min-h-screen flex flex-col`}>
        <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
        <PwaRegistrar />
        <LanguageProvider>
          <Navbar />
          <Toaster />
          {children}
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
