"use client";

import type { ReactNode } from "react";

import { getMessages, type Locale } from "@internal/config/i18n";
import { PageProviders as SharedPageProviders } from "@mystudio/ui/page-shell";

import { themeStore } from "@/stores/theme/theme-store";

type Props = {
  children: ReactNode;
  locale: Locale;
  mode: "light" | "dark";
  theme: "platform" | "paper";
};

export function PageProviders({ children, locale, mode, theme }: Props) {
  return (
    <SharedPageProviders
      accent="cyan"
      defaultMode={mode}
      defaultTheme={theme}
      locale={locale}
      messages={getMessages(locale)}
      store={themeStore}
    >
      {children}
    </SharedPageProviders>
  );
}
