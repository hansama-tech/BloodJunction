import { Metadata } from "next";
import BlogsClient from "./BlogsClient";

export const metadata: Metadata = {
  title: "Blogs",
  description: "Read inspiring stories and informative articles from the blood donation community.",
};

export default function BlogsPage() {
  return <BlogsClient />;
}
