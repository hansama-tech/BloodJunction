import { Metadata } from "next";
import RequestBloodClient from "./RequestBloodClient";

export const metadata: Metadata = {
  title: "Request Blood",
  description: "Need blood urgently? Post a request and connect with donors in your area.",
};

export default function RequestBloodPage() {
  return <RequestBloodClient />;
}
