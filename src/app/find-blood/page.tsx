import { Metadata } from "next";
import FindBloodClient from "./FindBloodClient";

export const metadata: Metadata = {
  title: "Find Blood Donors Near You",
  description:
    "Search for registered blood donors near your location. Filter by blood group (A+, B+, O-, AB+) and area to find available donors instantly.",
  keywords: ["find blood donor", "blood donor near me", "A positive donor", "O negative donor", "blood group search"],
  openGraph: {
    title: "Find Blood Donors Near You | Blood Junction",
    description: "Search registered blood donors near your location by blood group and area.",
    images: ["/og-banner.png"],
  },
};

export default function FindBloodPage() {
  return <FindBloodClient />;
}
