"use client";

import { useCallback } from "react";

import { defaultUiMessages } from "./default-messages";
import { useLocaleMessages } from "./LocaleProvider";
import type { UiMessages } from "./types";

type TextValues = Record<string, string | number>;

const defaults: UiMessages = defaultUiMessages;

/** Looks up a component message and fills placeholders in the translation or English fallback. */
export function useUiText(group: string) {
  const messages = useLocaleMessages().ui?.[group];
  const english = defaults[group];

  return useCallback(
    (message: string, fallbackOrValues?: string | TextValues, customValues?: TextValues) => {
      const fallback = typeof fallbackOrValues === "string" ? fallbackOrValues : undefined;
      const values = typeof fallbackOrValues === "object" ? fallbackOrValues : customValues;
      const translated = messages?.[message];
      const defaultText = english?.[message];
      const text =
        typeof translated === "string"
          ? translated
          : (fallback ?? (typeof defaultText === "string" ? defaultText : ""));
      if (!values) return text;
      return text.replace(/\{([a-zA-Z]\w*)\}/g, (placeholder, key: string) =>
        Object.hasOwn(values, key) ? String(values[key]) : placeholder,
      );
    },
    [english, messages],
  );
}
