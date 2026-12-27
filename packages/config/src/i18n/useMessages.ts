"use client";

import { useLocale } from "@mystudio/ui/locale";

import { defaultLocale, isLocale, type Locale } from "./locales";
import { getMessages, type Messages } from "./messages";

/** Limit the host language to the catalogs supported by the apps. */
export function useAppLocale(): Locale {
  const locale = useLocale();
  return isLocale(locale) ? locale : defaultLocale;
}

export function useMessages(): Messages {
  return getMessages(useAppLocale());
}
