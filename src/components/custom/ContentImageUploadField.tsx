"use client";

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
  heightClass = "h-[175px]",
  id,
}: ContentImageUploadFieldProps) {
  return (
    <div className="space-y-2">
      <Label className="text-gray-700 font-semibold block mb-2" htmlFor={id}>
        {label}
      </Label>
      <div
        className={`bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl p-6 flex flex-col items-center justify-center text-center ${heightClass} transition-colors hover:bg-gray-100 hover:border-gray-400 overflow-hidden`}
      >
        {imageUrl ? (
          <div className="relative w-full h-full min-h-[7rem] rounded-xl overflow-hidden bg-white">
            <img src={imageUrl} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              aria-label="Remove image"
              className="absolute top-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/50 text-white shadow-sm backdrop-blur-[2px] hover:bg-black/65"
              onClick={() => onImageUrlChange("")}
            >
              <X className="h-4 w-4 shrink-0" aria-hidden />
            </button>
          </div>
        ) : (
          <>
            <ImageIcon className="w-10 h-10 text-gray-400 mb-3" />
            {hint ? <p className="text-sm text-gray-500 font-medium mb-4">{hint}</p> : null}
            <ContentImageUploadButton
              onUploadedUrl={onImageUrlChange}
              buttonLabel={buttonLabel}
              successDescription="Cover image added successfully."
            />
          </>
        )}
      </div>
    </div>
  );
}
