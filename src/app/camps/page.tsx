import { Metadata } from "next";
import CampsClient from "./CampsClient";

export const metadata: Metadata = {
  title: "Upcoming Blood Donation Camps | Blood Junction",
  description: "Find and register for upcoming blood donation camps in your city. Join our mission to bridge the gap between blood donors and those in need.",
};

export default function CampsPage() {
  return <CampsClient />;
}
