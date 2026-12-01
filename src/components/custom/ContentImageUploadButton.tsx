"use client";
import { usePublicText } from "@/lib/public-page-text";

import { useEffect, useState } from "react";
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
  const uiText = usePublicText();
  const [token, setToken] = useState<string | null>();

  useEffect(() => {
    setToken(getJwtFromCookie() ?? null);
  }, []);

  if (token === undefined) {
    return <p className="text-xs text-slate-600" role="status">{uiText("Preparing upload…")}</p>;
  }
  if (!token) {
    return <p className="text-xs font-medium text-amber-900">{uiText("Log in first to upload images.")}</p>;
  }

  return (
    <UploadButton
      endpoint="contentImage"
      headers={() => ({ Authorization: `Bearer ${token}` })}
      appearance={{
        button:
          "rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50",
        allowedContent: "text-[10px] text-gray-500 mt-1",
      }}
      content={{
        button({ ready }) {
          return ready ? uiText(buttonLabel) : "Preparing upload…";
        },
      }}
      onClientUploadComplete={(res) => {
        const url = res[0]?.url;
        if (url) {
          onUploadedUrl(url);
          toast({ title: uiText(successTitle), description: uiText(successDescription) });
        }
      }}
      onUploadError={(err) => {
        toast({ title: uiText("Upload failed"), description: uiText(err.message), variant: "destructive" });
      }}
    />
  );
}
