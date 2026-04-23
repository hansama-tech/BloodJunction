import { Metadata } from "next";
import BloodBankClient from "./BloodBankClient";

export const metadata: Metadata = {
  title: "Blood Banks",
  description: "Find blood banks and storage centers across various locations.",
};

export default function BloodBankPage() {
  return <BloodBankClient />;
}
