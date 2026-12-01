import type { Metadata } from "next";
import type { ReactNode } from "react";
import WorkspaceHeader from "@/components/custom/WorkspaceHeader";

export const metadata: Metadata = {
  title: "Account access",
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f7f6f5]">
      <WorkspaceHeader />
      {children}
    </div>
  );
}
