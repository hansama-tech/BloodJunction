"use client";

import { usePublicDate, usePublicText } from "@/lib/public-page-text";

export default function TranslatedText({ text, values }: { text: string; values?: string[] }) {
  const translate = usePublicText();
  return <>{translate(text, values)}</>;
}

export function TranslatedDate({ value }: { value: string }) {
  const formatDate = usePublicDate();
  return <>{formatDate(value)}</>;
}
