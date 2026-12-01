"use client";
import { usePublicText } from "@/lib/public-page-text";

import { Image as ImageIcon, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { ContentImageUploadButton } from "@/components/custom/ContentImageUploadButton";

type ContentImageUploadFieldProps = {
  label: string;
  hint?: string;
  imageUrl: string;
  onImageUrlChange: (url: string) => void;
  buttonLabel?: string;
  heightClass?: string;
  id?: string;
};

export function ContentImageUploadField({
  label,
  hint,
  imageUrl,
  onImageUrlChange,
  buttonLabel = "Upload image",
  heightClass = "min-h-32",
  id,
}: ContentImageUploadFieldProps) {
  const uiText = usePublicText();
  return (
    <div className="space-y-2">
      <Label className="block font-medium text-slate-800" htmlFor={id}>
        {uiText(label)}
      </Label>
      <div
        className={`flex flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-center ${heightClass}`}
      >
        {imageUrl ? (
          <div className="relative aspect-video max-h-44 w-full overflow-hidden rounded-md bg-white">
            <img src={imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <button
              type="button"
              aria-label={uiText("Remove image")}
              className="absolute top-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/50 text-white shadow-sm backdrop-blur-[2px] hover:bg-black/65"
              onClick={() => onImageUrlChange("")}
            >
              <X className="h-4 w-4 shrink-0" aria-hidden />
            </button>
          </div>
        ) : (
          <>
            <ImageIcon className="mb-1.5 h-5 w-5 text-slate-500" aria-hidden="true" />
            {hint ? <p className="mb-2 text-sm text-slate-600">{uiText(hint)}</p> : null}
            <ContentImageUploadButton
              onUploadedUrl={onImageUrlChange}
              buttonLabel={buttonLabel}
              successDescription={uiText("Cover image added successfully.")}
            />
          </>
        )}
      </div>
    </div>
  );
}
