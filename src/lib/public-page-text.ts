"use client";

import { useCallback, type FormEvent } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { publicPageTranslations } from "@/locales/public-pages";

export function usePublicText() {
  const { language } = useLanguage();
  return useCallback((english: string, values: readonly unknown[] = []) => {
    const translations = publicPageTranslations[english];
    const message = language === "gu" ? translations?.[0] : language === "hi" ? translations?.[1] : undefined;
    return (message ?? english).replace(/\{(\d+)\}/g, (_, position: string) => String(values[Number(position)] ?? ""));
  }, [language]);
}

export function usePublicDate() {
  const { language } = useLanguage();
  return useCallback((value: string | Date, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) => {
    const date = typeof value === "string" ? new Date(value) : value;
    if (!Number.isFinite(date.getTime())) return typeof value === "string" ? value : "";
    return new Intl.DateTimeFormat(`${language}-IN`, { timeZone: "Asia/Kolkata", ...options }).format(date);
  }, [language]);
}

export function usePublicFormMessages() {
  const tr = usePublicText();

  function onInvalid(event: FormEvent<HTMLFormElement>) {
    const field = event.target;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
    field.setCustomValidity("");
    const validity = field.validity;
    if (validity.valid) return;
    if (validity.valueMissing) field.setCustomValidity(tr("This field is required."));
    else if (validity.typeMismatch && field.type === "email") field.setCustomValidity(tr("Enter a valid email address."));
    else if (validity.patternMismatch && field.type === "tel") field.setCustomValidity(tr("Enter a 10-digit mobile number."));
    else if (validity.rangeOverflow || validity.rangeUnderflow || validity.badInput || validity.stepMismatch) {
      field.setCustomValidity(tr("Enter a valid number or date within the allowed range."));
    } else field.setCustomValidity(tr("Check this value."));
  }

  function clearValidity(event: FormEvent<HTMLFormElement>) {
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
      field.setCustomValidity("");
    }
  }

  return { onInvalid, onInput: clearValidity, onBlur: clearValidity };
}
