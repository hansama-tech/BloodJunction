import { redirect } from "next/navigation";
import { normalizeBloodGroup } from "@/lib/public-directory";

export default function BloodGroupPage({ searchParams }: { searchParams: { blood?: string } }) {
  const group = normalizeBloodGroup(searchParams.blood);
  redirect(group ? "/find-blood?bloodGroup=" + encodeURIComponent(group) : "/find-blood");
}
