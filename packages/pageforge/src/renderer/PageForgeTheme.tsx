"use client";

import { type ComponentPropsWithoutRef, useEffect, useState, useSyncExternalStore } from "react";

import {
  type PageForgeSectionTheme,
  type PageForgeSettings,
  pageForgeSectionThemeSchema,
} from "@internal/types/page";
import { ThemeScopeProvider } from "@mystudio/ui/theme/providers";

import { scopeProps } from "./theme";

const query = "(prefers-color-scheme: dark)";
const light = () => false;

function prefersDark() {
  return window.matchMedia?.(query).matches ?? false;
}

function subscribe(listener: () => void) {
  const media = window.matchMedia?.(query);
  media?.addEventListener("change", listener);
  return () => media?.removeEventListener("change", listener);
}

export function useSystemPageForgeTheme() {
  return useSyncExternalStore(subscribe, prefersDark, light) ? "dark" : "light";
}

// Only a parent on the preview URL's origin can receive the reply port.
function useThumbnailTheme() {
  const [theme, setTheme] = useState<PageForgeSectionTheme>();
  useEffect(() => {
    if (window.parent === window) return;
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = ({ data }) => {
      setTheme(pageForgeSectionThemeSchema.safeParse(data).data);
    };
    window.parent.postMessage("pageforge:thumbnail", window.location.origin, [port2]);
    return () => port1.close();
  }, []);
  return theme;
}

export function PageForgeTheme({
  theme,
  appearance,
  ...props
}: ComponentPropsWithoutRef<"div"> & {
  theme: PageForgeSettings["theme"];
  appearance?: PageForgeSettings["appearance"];
}) {
  const system = useSystemPageForgeTheme();
  const live = useThumbnailTheme();
  const choice = live?.mode ?? theme;
  const mode = choice === "system" ? system : choice;
  return <ThemeScopeProvider {...props} {...scopeProps(live ?? appearance)} isolated mode={mode} />;
}
