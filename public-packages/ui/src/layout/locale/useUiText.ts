"use client";

import { useCallback } from "react";

import { useLocaleMessages } from "./LocaleProvider";

type TextValues = Record<string, string | number>;

/** Looks up a component message and fills placeholders in the translation or English fallback. */
export function useUiText(group: string) {
  const messages = useLocaleMessages().ui?.[group];

  return useCallback(
    (message: string, english: string, values?: TextValues) => {
      const translated = messages?.[message];
      const text = typeof translated === "string" ? translated : english;
      if (!values) return text;
      return text.replace(/\{([a-zA-Z]\w*)\}/g, (placeholder, key: string) =>
        Object.hasOwn(values, key) ? String(values[key]) : placeholder,
      );
    },
    [messages],
  );
}
