import { Metadata } from "next";
import FindBloodClient from "./FindBloodClient";

export const metadata: Metadata = {
  title: "Find Blood",
  description: "Search for available blood donors near your location. Select a blood group and enter an area to see the list.",
};

export default function FindBloodPage() {
  return <FindBloodClient />;
}
