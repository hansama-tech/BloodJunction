import { Metadata } from "next";
import BloodGroupClient from "./BloodGroupClient";

type Props = {
  searchParams: { blood?: string };
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const blood = searchParams.blood || "";
  return {
    title: blood ? `${blood} Blood Donors` : "Blood Donors",
    description: `List of available ${blood} blood donors in India. Connect and save lives.`,
  };
}

export default function BloodGroupPage() {
  return <BloodGroupClient />;
}
