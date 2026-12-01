import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publicDonorSelect } from "@/lib/public-blood-records";
import DonorDetails from "./DonorDetails";
import { db } from "../../../../db/connect";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Donor details", robots: { index: false, follow: false } };

export default async function DonorDetailsPage({ params }: { params: { bloodDetails: string } }) {
  const id = params.bloodDetails;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  const donor = await db.bloodDonors.findFirst({ where: { id, isAvailable: true }, select: publicDonorSelect });
  if (!donor) notFound();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://www.bloodjunction.com";
  return <DonorDetails donor={donor} origin={origin} />;
}
