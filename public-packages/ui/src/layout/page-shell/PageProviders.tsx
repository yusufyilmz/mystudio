"use client";

import type { ComponentProps } from "react";

import { LucideProvider } from "lucide-react";

// Imported from their own files, so a page does not also load the companion or appearance panels.
import {
  CompanionLayoutContext,
  type CompanionLayoutStorage,
} from "../../chat/agent-companion/layout-storage";
import { ToastProvider } from "../../feedback/toast/ToastProvider";
import {
  ThemeProvider,
  type ThemeProviderProps,
} from "../../theme/providers/theme-provider/ThemeProvider";
import { LocaleProvider, type LocaleProviderProps } from "../locale";

export type PageProvidersProps = ThemeProviderProps &
  LocaleProviderProps & {
    /** Storage for companion position and size. Omit to keep the host's storage. */
    companionLayout?: CompanionLayoutStorage;
    /** Default size and stroke of every icon. An icon's own props still win. */
    icons?: Omit<ComponentProps<typeof LucideProvider>, "children">;
  };

/** Provides the page theme, interface language, translations and notifications. */
export function PageProviders({
  children,
  companionLayout,
  icons,
  locale,
  messages,
  ...theme
}: PageProvidersProps) {
  let content = <ToastProvider>{children}</ToastProvider>;
  if (companionLayout) {
    content = (
      <CompanionLayoutContext.Provider value={companionLayout}>
        {content}
      </CompanionLayoutContext.Provider>
    );
  }
  const page = <ThemeProvider {...theme}>{content}</ThemeProvider>;
  return (
    <LocaleProvider locale={locale} messages={messages}>
      {icons ? <LucideProvider {...icons}>{page}</LucideProvider> : page}
    </LocaleProvider>
  );
}
