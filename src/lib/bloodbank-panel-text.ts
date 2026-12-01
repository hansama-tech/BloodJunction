"use client";

import { createContext, useCallback, useContext } from "react";
import { useLanguage } from "@/context/LanguageContext";

export const PanelTextContext = createContext<Record<string, string[]> | null>(null);

export function usePanelText(enabled = true) {
  const { language } = useLanguage();
  const translations = useContext(PanelTextContext);
  return useCallback((english: string, values: readonly unknown[] = []) => {
    const index = language === "gu" ? 0 : language === "hi" ? 1 : -1;
    const message = enabled && index >= 0 ? translations?.[english]?.[index] ?? english : english;
    return message.replace(/\{(\d+)\}/g, (_, position: string) => String(values[Number(position)] ?? ""));
  }, [enabled, language, translations]);
}

export function usePanelLocale() {
  const { language } = useLanguage();
  return `${language}-IN`;
}
