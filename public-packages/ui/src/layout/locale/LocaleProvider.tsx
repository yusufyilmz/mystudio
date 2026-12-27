"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";

import type { AppearanceLabels } from "../../theme/appearance/appearance-text";

/** Shared component messages grouped by component, then by message key. */
export type UiMessages = Readonly<Record<string, Readonly<Record<string, string>>>>;

export type LocaleMessages = {
  appearance?: AppearanceLabels;
  ui?: UiMessages;
  [namespace: string]: unknown;
};

export type LocaleProviderProps = {
  children: ReactNode;
  /** Interface language. Inherits from the host or defaults to English. */
  locale?: string;
  /** Inherits the host catalog only for the same language. Missing UI labels use English. */
  messages?: LocaleMessages;
};

const emptyMessages: LocaleMessages = {};
const LocaleContext = createContext({ locale: "en", messages: emptyMessages });

/** Shares the interface language and its translations with the page and its controls. */
export function LocaleProvider({ children, ...props }: LocaleProviderProps) {
  const parent = useContext(LocaleContext);
  const locale = props.locale ?? parent.locale;
  const messages = props.messages ?? (locale === parent.locale ? parent.messages : emptyMessages);
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext).locale;
}

export function useLocaleMessages() {
  return useContext(LocaleContext).messages;
}
