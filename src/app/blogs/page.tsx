import { Metadata } from "next";
import BlogsClient from "./BlogsClient";

export const metadata: Metadata = {
  title: "Blood Donation Blogs & Articles",
  description:
    "Read inspiring stories, tips, and informative articles about blood donation, donor experiences, and health from the Blood Junction community.",
  keywords: ["blood donation blog", "donation stories", "health articles", "blood donor experience"],
  openGraph: {
    title: "Blood Donation Blogs & Articles | Blood Junction",
    description: "Inspiring stories, tips, and articles about blood donation from the Blood Junction community.",
    images: ["/og-banner.png"],
  },
};

export default function BlogsPage() {
  return <BlogsClient />;
}
