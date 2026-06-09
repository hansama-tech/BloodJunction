import { Metadata } from "next";
import EventClient from "./EventClient";

export const metadata: Metadata = {
  title: "Blood Donation Events & Camps Near You",
  description:
    "Discover upcoming blood donation camps and community events in your area. Participate and help build a stronger blood supply for those in need.",
  keywords: ["blood donation camp", "blood donation event", "donation drive", "blood camp near me"],
  openGraph: {
    title: "Blood Donation Events & Camps | Blood Junction",
    description: "Discover and join blood donation camps and events near you.",
    images: ["/og-banner.png"],
  },
};

export default function EventPage() {
  return <EventClient />;
}
