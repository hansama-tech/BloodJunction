import { Metadata } from "next";
import DonateBloodClient from "./DonateBloodClient";

export const metadata: Metadata = {
  title: "Donate Blood — Register as a Blood Donor",
  description:
    "Become a lifesaver today. Register as a voluntary blood donor on Blood Junction and help patients in need. One donation can save up to 3 lives.",
  keywords: ["donate blood", "blood donor registration", "voluntary blood donation", "blood donation india", "become blood donor"],
  openGraph: {
    title: "Donate Blood — Register as a Donor | Blood Junction",
    description: "Register as a voluntary blood donor and help save lives. One donation can save up to 3 lives.",
    images: ["/og-banner.png"],
  },
};

export default function DonateBloodPage() {
  return <DonateBloodClient />;
}
