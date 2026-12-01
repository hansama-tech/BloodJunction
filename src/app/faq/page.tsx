import type { Metadata } from "next";
import FAQ from "@/components/custom/FAQ";

export const metadata: Metadata = { title: "Frequently asked questions" };

export default function FAQPage() {
  return <main className="bj-page">
    <div className="bj-container-narrow"><FAQ standalone /></div>
  </main>;
}
