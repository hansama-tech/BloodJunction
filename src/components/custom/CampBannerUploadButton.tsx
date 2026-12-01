"use client";

import { UploadButton } from "@/lib/uploadthing";
import { getJwtFromCookie } from "@/lib/client-auth";
import { toast } from "@/components/ui/use-toast";
import { usePanelText } from "@/lib/bloodbank-panel-text";

/** UploadThing picker for camp banners; JWT must match blood bank APIs. */
export function CampBannerUploadButton({ onUploadedUrl }: { onUploadedUrl: (url: string) => void }) {
  const tr = usePanelText();
  const token = getJwtFromCookie();
  if (!token) {
    return <p className="text-[11px] text-amber-800 font-semibold">{tr("Log in first to upload banner images.")}</p>;
  }

  return (
    <UploadButton
      endpoint="campBannerImage"
      headers={() => ({ Authorization: `Bearer ${token}` })}
      appearance={{
        button: "rounded-lg border border-gray-200 bg-white text-gray-800 text-[11px] font-black hover:bg-gray-50",
        allowedContent: "text-[10px] text-gray-500 mt-1",
      }}
      content={{
        button({ ready }) {
          return ready ? tr("Upload banner image") : tr("Preparing upload…");
        },
        allowedContent: () => tr("Banner image"),
      }}
      onClientUploadComplete={(res) => {
        const url = res[0]?.url;
        if (url) {
          onUploadedUrl(url);
          toast({ title: tr("Banner image uploaded"), description: tr("URL filled in automatically.") });
        }
      }}
      onUploadError={(err) => {
        toast({ title: tr("Upload failed"), description: tr(err.message), variant: "destructive" });
      }}
    />
  );
}
