"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { resolveAppearanceMode } from "../../apply/page/apply-theme";
import type { AppearanceMode, AppearanceValues } from "../../variables";

export type ResolvedTheme = "light" | "dark";

export interface ThemePreferences {
  activeMode: AppearanceMode | null;
  reset: () => void;
  setMode: (mode: AppearanceMode) => void;
  setValues: (values: AppearanceValues) => void;
  /** Changes the latest saved choices. A host without it gets `setValues`. */
  updateValues?: (change: (current: AppearanceValues) => AppearanceValues) => void;
  values: AppearanceValues;
}

export const ThemeContext = createContext<{
  defaultMode?: AppearanceMode;
  mode: ResolvedTheme;
  toggle: () => void;
  preferences?: ThemePreferences;
} | null>(null);

/** Standalone controls keep edits locally until a host supplies controlled preferences. */
export function useThemeControls() {
  const host = useContext(ThemeContext);
  const [activeMode, setActiveMode] = useState<AppearanceMode | null>(null);
  const [values, setValues] = useState<AppearanceValues>({});
  const [localMode, setLocalMode] = useState<ResolvedTheme>("dark");
  const mode = host?.mode ?? localMode;

  const applyLocalMode = useCallback(
    (resolved: ResolvedTheme) => {
      if (!host) setLocalMode(resolved);
      else if (host.mode !== resolved) host.toggle();
    },
    [host],
  );

  // A full provider owns system changes. Standalone and toggle-only hosts need a local listener.
  useEffect(() => {
    if (host?.preferences || activeMode !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => applyLocalMode(media.matches ? "dark" : "light");
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [activeMode, applyLocalMode, host?.preferences]);

  function setMode(next: AppearanceMode) {
    setActiveMode(next);
    applyLocalMode(resolveAppearanceMode(next));
  }

  return {
    defaultMode: host?.defaultMode,
    mode,
    preferences: host?.preferences ?? {
      activeMode,
      reset: () => {
        setActiveMode(null);
        setLocalMode("dark");
        setValues({});
      },
      setMode,
      setValues,
      updateValues: setValues,
      values,
    },
    toggle: host?.toggle ?? (() => setMode(mode === "light" ? "dark" : "light")),
  };
}
