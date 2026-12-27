"use client";

import { accountPreferenceSession, companionStorage } from "@internal/assistant/companion";
import { getMessages, type Locale } from "@internal/config/i18n";
import { useAppLocale } from "@internal/config/i18n/react";
import type { CompanionLayoutStorage } from "@mystudio/ui/agent-companion";
import { PageProviders as SharedPageProviders } from "@mystudio/ui/page-shell";
import type { ThemeProviderProps } from "@mystudio/ui/theme/providers";

import type { StudioRequest } from "@/providers/requests/request-context";
import { themeStore } from "@/stores/theme-store";

import { RequestProvider } from "../requests/RequestProvider";

type PageProvidersOptions = Pick<
  ThemeProviderProps,
  "accent" | "children" | "defaultMode" | "defaultTheme" | "portfolioTheme"
> & {
  locale?: Locale;
  request?: StudioRequest;
};

export function PageProviders({
  accent,
  children,
  defaultTheme,
  defaultMode,
  locale,
  portfolioTheme,
  request,
}: PageProvidersOptions) {
  const inheritedLocale = useAppLocale();
  const activeLocale = locale ?? inheritedLocale;
  return (
    <SharedPageProviders
      accent={accent}
      companionLayout={layouts}
      defaultMode={defaultMode}
      defaultPointerEffects
      defaultTheme={defaultTheme}
      locale={activeLocale}
      messages={getMessages(activeLocale)}
      portfolioTheme={portfolioTheme}
      store={themeStore}
    >
      <RequestProvider request={request}>{children}</RequestProvider>
    </SharedPageProviders>
  );
}

const layouts: CompanionLayoutStorage = {
  readLayout: companionStorage.readLayout,
  subscribe: accountPreferenceSession.subscribe,
  writeLayout: companionStorage.writeLayout,
};
