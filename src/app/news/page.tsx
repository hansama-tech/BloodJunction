import { Metadata } from "next";
import NewsClient from "./NewsClient";

export const metadata: Metadata = {
  title: "News",
  description: "Stay updated with the latest news and announcements from Blood Junction.",
};

export default function NewsPage() {
  return <NewsClient />;
}
