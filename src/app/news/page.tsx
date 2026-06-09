import { Metadata } from "next";
import NewsClient from "./NewsClient";

export const metadata: Metadata = {
  title: "Blood Bank News & Health Updates",
  description:
    "Stay updated with the latest blood bank news, health advisories, and announcements from Blood Junction and the blood donation community across India.",
  keywords: ["blood bank news", "blood donation news", "health updates", "blood junction news"],
  openGraph: {
    title: "Blood Bank News & Updates | Blood Junction",
    description: "Latest news and health updates from Blood Junction and the blood donation community.",
    images: ["/og-banner.png"],
  },
};

export default function NewsPage() {
  return <NewsClient />;
}
