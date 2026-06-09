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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.bloodjunction.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Blood Junction — Find Blood Donors & Banks Near You",
    template: "%s | Blood Junction",
  },
  description:
    "Blood Junction is India's trusted blood donation platform. Find blood donors, locate nearby blood banks, request emergency blood, and register as a donor — all in one place.",
  keywords: [
    "blood donation",
    "blood bank",
    "find blood donor",
    "blood request",
    "emergency blood",
    "donate blood india",
    "blood junction",
    "blood bank near me",
    "A+ blood donor",
    "O- blood donor",
  ],
  authors: [{ name: "Blood Junction" }],
  creator: "Blood Junction",
  publisher: "Blood Junction",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Blood Junction",
    title: "Blood Junction — Find Blood Donors & Banks Near You",
    description:
      "India's trusted blood donation platform. Find donors, locate blood banks, and request emergency blood — all in one place.",
    images: [
      {
        url: "/og-banner.png",
        width: 1200,
        height: 630,
        alt: "Blood Junction — Connecting Donors, Saving Lives",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blood Junction — Find Blood Donors & Banks Near You",
    description:
      "India's trusted blood donation platform. Find donors, locate blood banks, and request emergency blood.",
    images: ["/og-banner.png"],
    creator: "@bloodjunction",
  },
  icons: {
    icon: "/favicon.png",
    apple: "/icon.png",
  },
  manifest: "/manifest.json",
};

export const viewport = {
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
