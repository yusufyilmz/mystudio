"use client";

import { useContext, useMemo } from "react";

import { useRootAttribute } from "../../../hooks/useRootAttribute";
import { cn } from "../../../styles/cn";
import {
  backgroundPreferences,
  cleanThemePreferences,
  interfaceThemePresets,
  themeBackground,
} from "../../variables";
import { effectMotionLimits } from "../../variables/effects";
import { BackgroundContext } from "../background-context";
import { themeScopeAttributes } from "./attributes";
import { ThemeScopeContext, useThemeScopeValue } from "./theme-scope-context";
import type { ThemeScopeBrand, ThemeScopeMode, ThemeScopeProps } from "./types";

/**
 * A themed region for previews, pages and sections. It writes to its own element only,
 * so sibling scopes and the document root are unaffected.
 */
export function ThemeScopeProvider({
  isolated,
  mode = isolated ? "light" : undefined,
  theme = isolated ? "platform" : undefined,
  brand,
  appearance,
  background,
  className,
  style,
  children,
  ...props
}: ThemeScopeProps) {
  const parent = useThemeScopeValue();
  const inheritedBackground = useContext(BackgroundContext);
  const rootMode = useRootAttribute("data-mode") as ThemeScopeMode | undefined;
  const rootTheme = useRootAttribute("data-theme") as ThemeScopeProps["theme"];
  const rootBrand = useRootAttribute("data-brand") as ThemeScopeBrand | undefined;
  // Repeat inherited color attributes together for local CSS rules and portals.
  const recolors = Boolean(mode || theme || brand);
  const resolvedMode = mode ?? parent?.mode ?? (recolors ? rootMode : undefined);
  const resolvedTheme = theme ?? parent?.theme ?? (recolors ? rootTheme : undefined);
  const independent = isolated || parent?.isolated;
  const inheritedBrand = parent?.brand ?? (recolors && !independent ? rootBrand : undefined);
  const resolvedBrand = isolated ? brand : (brand ?? inheritedBrand);
  const rootAnimation = useRootAttribute("data-animation");
  const rootTransition = useRootAttribute("data-transition");
  const value = useMemo(() => {
    const defaults = theme ? interfaceThemePresets[theme] : parent?.appearance;
    const inheritedOverrides = isolated ? undefined : parent?.overrides;
    const localOverrides = {
      ...cleanThemePreferences(appearance),
      ...backgroundPreferences(background),
    };
    const preferences = {
      ...defaults,
      ...inheritedOverrides,
      ...backgroundPreferences(isolated ? undefined : inheritedBackground),
      ...localOverrides,
    };
    // A portal leaves the ancestor selector behind. Carry explicit limits across that boundary.
    for (const key of effectMotionLimits) {
      if (parent?.appearance[key] === "0") preferences[key] = "0";
    }
    // A nested theme cannot opt a visitor back into motion.
    if (parent?.appearance.animation === "none" || rootAnimation === "none")
      preferences.animation = "none";
    if (parent?.appearance.transition === "none" || rootTransition === "none")
      preferences.transition = "none";
    return {
      appearance: preferences,
      background: themeBackground(preferences),
      brand: resolvedBrand,
      isolated: independent,
      mode: resolvedMode,
      overrides: { ...inheritedOverrides, ...localOverrides },
      theme: resolvedTheme,
    };
  }, [
    independent,
    resolvedMode,
    resolvedTheme,
    resolvedBrand,
    parent,
    appearance,
    background,
    inheritedBackground,
    isolated,
    theme,
    rootAnimation,
    rootTransition,
  ]);
  const { style: scopeStyle, ...attributes } = themeScopeAttributes(value);

  return (
    <ThemeScopeContext.Provider value={value}>
      <div
        {...props}
        {...attributes}
        className={cn(
          resolvedMode === "dark" && "dark",
          recolors && "bg-background text-foreground",
          className,
        )}
        style={{ ...scopeStyle, ...style }}
      >
        <BackgroundContext.Provider value={value.background}>{children}</BackgroundContext.Provider>
      </div>
    </ThemeScopeContext.Provider>
  );
}
