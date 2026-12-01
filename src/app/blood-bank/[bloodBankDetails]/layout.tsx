import { Metadata } from "next";
import { findBloodBankByIdOrSlug } from "@/lib/bloodbank-slug";

export async function generateMetadata({
  params,
}: {
  params: { bloodBankDetails: string };
}): Promise<Metadata> {
  const bank = await findBloodBankByIdOrSlug(params.bloodBankDetails);

  if (!bank || bank.status !== "APPROVED") {
    return {
      title: "Blood Bank Not Found",
      description: "The requested blood bank could not be found.",
      robots: { index: false, follow: false },
    };
  }

  const location = [bank.city, bank.district, bank.state].filter(Boolean).join(", ");
  const title = `${bank.organization} - Blood Bank in ${bank.city || bank.district}`;
  const description = `Find blood availability, contact details, and address for ${bank.organization} located in ${location}. View live stock and request blood today.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: ["/og-banner.png"],
    },
  };
}

export default function BloodBankLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
