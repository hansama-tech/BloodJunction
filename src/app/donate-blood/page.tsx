import { Metadata } from "next";
import DonateBloodClient from "./DonateBloodClient";

export const metadata: Metadata = {
  title: "Donate Blood",
  description: "Become a lifesaver. Register yourself as a blood donor and help those in need.",
};

export default function DonateBloodPage() {
  return <DonateBloodClient />;
}
