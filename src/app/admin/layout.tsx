import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { verifyAdminBasicAuth } from "@/lib/admin-auth";
import TranslatedText from "@/components/custom/TranslatedText";
import WorkspaceHeader from "@/components/custom/WorkspaceHeader";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!verifyAdminBasicAuth({ headers: headers() })) notFound();
  return <>
    <WorkspaceHeader title={<TranslatedText text="Admin" />} sticky />
    {children}
  </>;
}
