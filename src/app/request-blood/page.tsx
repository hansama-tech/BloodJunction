import { Metadata } from "next";
import RequestBloodClient from "./RequestBloodClient";

export const metadata: Metadata = {
  title: "Request Blood — Emergency Blood Request",
  description:
    "Need blood urgently? Post an emergency blood request on Blood Junction and get connected with nearby donors and blood banks immediately.",
  keywords: ["emergency blood request", "need blood urgently", "blood requirement", "request blood online", "urgent blood need"],
  openGraph: {
    title: "Request Blood — Emergency Blood Request | Blood Junction",
    description: "Post an emergency blood request and get connected with nearby donors and blood banks immediately.",
    images: ["/og-banner.png"],
  },
};

export default function RequestBloodPage() {
  return <RequestBloodClient />;
}
