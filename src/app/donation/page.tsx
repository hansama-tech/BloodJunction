import { permanentRedirect } from "next/navigation";

export default function DonationPage() {
  permanentRedirect("/donate-blood");
}
