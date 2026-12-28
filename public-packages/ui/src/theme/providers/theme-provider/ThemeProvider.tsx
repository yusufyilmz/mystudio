"use client";

import { type ComponentProps, type ReactNode, useEffect, useMemo, useRef, useState } from "react";

import { LucideProvider } from "lucide-react";

import {
  type AppearanceRestore,
  applyDocumentTheme,
  applyRoutePortfolioTheme,
  readAppearanceRestore,
  resolveAppearanceMode,
  restoreBackgroundAttributes,
} from "../../apply/page/apply-theme";
import {
  type AppearanceMode,
  type AppearanceValue,
  backgroundPreferences,
  cleanThemePreferences,
  type ThemeBackground,
  themeBackground,
} from "../../variables";
import { BackgroundContext } from "../background-context";
import { type ResolvedTheme, ThemeContext } from "./theme-context";
import type { ThemeStore } from "./theme-store";
import { useThemeSettings } from "./useThemeStore";

export type ThemeProviderProps = {
  /** The app's store, from `createThemeStore`. */
  store: ThemeStore;
  accent?: AppearanceValue<"accent">;
  /** Named defaults for Background. Saved choices override individual settings. */
  background?: ThemeBackground;
  /** A chosen brand without a chosen theme removes `data-theme`, so the brand colors apply. */
  brandReplacesTheme?: boolean;
  children: ReactNode;
  defaultIconColor?: AppearanceValue<"icon-color">;
  defaultTheme?: AppearanceValue<"theme"> | null;
  defaultMode: AppearanceMode;
  /** `false` turns pointer effects, such as the mouse glow, off until the visitor allows them. */
  defaultPointerEffects?: boolean;
  /** Default size and stroke of every icon. An icon's own props still win. */
  icons?: Omit<ComponentProps<typeof LucideProvider>, "children">;
  portfolioTheme?: string;
  /** The mode that resetting the appearance chooses. */
  resetMode?: AppearanceMode;
};

/** Applies the page's theme and the visitor's choices, and supplies them to theme controls. */
export function ThemeProvider({
  store,
  accent,
  background,
  brandReplacesTheme,
  children,
  defaultIconColor = "inherit",
  defaultTheme,
  defaultMode,
  defaultPointerEffects,
  icons,
  portfolioTheme,
  resetMode = "system",
}: ThemeProviderProps) {
  const [mode, setMode] = useState<ResolvedTheme>(defaultMode === "light" ? "light" : "dark");
  const { activeMode, themePreferences } = useThemeSettings(store);
  const defaults = useMemo(() => backgroundPreferences(background), [background]);
  const values = useMemo(() => cleanThemePreferences(themePreferences), [themePreferences]);
  const resolvedBackground = useMemo(
    () => themeBackground({ ...defaults, ...values }),
    [defaults, values],
  );
  const restoreRef = useRef<AppearanceRestore | null>(null);
  useEffect(() => {
    store.hydrate();
    const root = document.documentElement;
    const restore = restoreRef.current ?? readAppearanceRestore(root);
    restoreRef.current = restore;
    const apply = () => {
      const { activeMode, themePreferences } = store.getState();
      const resolved = resolveAppearanceMode(activeMode ?? defaultMode);
      const choices = cleanThemePreferences(themePreferences);
      setMode(resolved);
      applyDocumentTheme(
        root,
        {
          accent,
          brandReplacesTheme,
          iconColor: defaultIconColor,
          mode: resolved,
          pointerEffects: defaultPointerEffects,
          preferences: { ...defaults, ...choices },
          theme: defaultTheme,
        },
        restore,
      );
      applyRoutePortfolioTheme(root, portfolioTheme, choices);
    };
    apply();
    const unsubscribe = store.subscribe(apply);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncTabs = (event: StorageEvent) => {
      if (event.key === store.storageKey || event.key === null) store.reload();
    };
    media.addEventListener("change", apply);
    window.addEventListener("storage", syncTabs);
    return () => {
      unsubscribe();
      restoreBackgroundAttributes(root, restore);
      media.removeEventListener("change", apply);
      window.removeEventListener("storage", syncTabs);
    };
  }, [
    store,
    accent,
    defaults,
    brandReplacesTheme,
    defaultIconColor,
    defaultTheme,
    defaultMode,
    defaultPointerEffects,
    portfolioTheme,
  ]);
  const toggle = () => store.setState({ activeMode: mode === "dark" ? "light" : "dark" });
  return (
    <ThemeContext.Provider
      value={{
        defaultMode,
        mode,
        preferences: {
          activeMode,
          reset: () => store.setState({ activeMode: resetMode, themePreferences: {} }),
          setMode: (next) => store.setState({ activeMode: next }),
          setValues: (values) => store.setState({ themePreferences: values }),
          updateValues: (change) =>
            store.setState({
              themePreferences: change(cleanThemePreferences(store.getState().themePreferences)),
            }),
          values,
        },
        toggle,
      }}
    >
      <LucideProvider nonScalingStroke {...icons}>
        <BackgroundContext.Provider value={resolvedBackground}>
          {children}
        </BackgroundContext.Provider>
      </LucideProvider>
    </ThemeContext.Provider>
  );
}
