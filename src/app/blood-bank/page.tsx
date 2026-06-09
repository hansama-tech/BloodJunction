import { Metadata } from "next";
import BloodBankClient from "./BloodBankClient";

export const metadata: Metadata = {
  title: "Blood Banks Directory — Find Nearby Centers",
  description:
    "Browse our verified directory of blood banks and storage centers across India. Filter by state, district, and city to find the nearest blood bank to you.",
  keywords: ["blood bank near me", "blood storage center", "blood bank directory india", "find blood bank"],
  openGraph: {
    title: "Blood Banks Directory | Blood Junction",
    description: "Find verified blood banks and storage centers near you across India.",
    images: ["/og-banner.png"],
  },
};

export default function BloodBankPage() {
  return <BloodBankClient />;
}
