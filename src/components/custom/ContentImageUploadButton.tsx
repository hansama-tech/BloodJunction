"use client";

import { UploadButton } from "@/lib/uploadthing";
import { getJwtFromCookie } from "@/lib/client-auth";
import { toast } from "@/components/ui/use-toast";

type ContentImageUploadButtonProps = {
  onUploadedUrl: (url: string) => void;
  buttonLabel?: string;
  successTitle?: string;
  successDescription?: string;
};

/** UploadThing picker for authenticated content cover images. */
export function ContentImageUploadButton({
  onUploadedUrl,
  buttonLabel = "Upload image",
  successTitle = "Image uploaded",
  successDescription = "Your image is ready to use.",
}: ContentImageUploadButtonProps) {
  const token = getJwtFromCookie();
  if (!token) {
    return <p className="text-[11px] text-amber-800 font-semibold">Log in first to upload images.</p>;
  }

  return (
    <UploadButton
      endpoint="contentImage"
      headers={() => ({ Authorization: `Bearer ${token}` })}
      appearance={{
        button:
          "rounded-lg border border-gray-200 bg-white text-gray-800 text-sm font-semibold hover:bg-gray-50 px-4 py-2",
        allowedContent: "text-[10px] text-gray-500 mt-1",
      }}
      content={{
        button({ ready }) {
          return ready ? buttonLabel : "Preparing upload…";
        },
      }}
      onClientUploadComplete={(res) => {
        const url = res[0]?.url;
        if (url) {
          onUploadedUrl(url);
          toast({ title: successTitle, description: successDescription });
        }
      }}
      onUploadError={(err) => {
        toast({ title: "Upload failed", description: err.message, variant: "destructive" });
      }}
    />
  );
}
