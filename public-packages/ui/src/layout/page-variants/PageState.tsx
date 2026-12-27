"use client";

import { CircleAlert, Compass, LogIn, Search, ShieldX, WifiOff } from "lucide-react";

import { useUiText } from "../locale";
import { isLocalLayout } from "./styles";
import { ViewState, type ViewStateLayout, type ViewStateProps } from "./ViewState";

type PageStatePreset = ViewStateProps & { key: string; description: string };

const presets = {
  "load-error": {
    announcement: "alert",
    description: "Please try again later.",
    eyebrow: "Error",
    icon: <CircleAlert />,
    key: "loadError",
    title: "We couldn’t load this page",
    tone: "error",
    type: "elevated",
  },
  loading: {
    description: "Please wait a moment.",
    key: "loading",
    loading: true,
    title: "Loading",
    type: "ghost",
  },
  "no-access": {
    description: "You don’t have permission to view this page.",
    icon: <ShieldX />,
    key: "noAccess",
    title: "Access required",
    type: "elevated",
  },
  "no-results": {
    description: "Try a different search or clear your filters.",
    icon: <Search />,
    key: "noResults",
    layout: "inline",
    title: "No results found",
    type: "ghost",
  },
  "not-found": {
    description: "This page doesn’t exist.",
    eyebrow: "404",
    headingRole: "cinematic",
    icon: <Compass />,
    key: "notFound",
    title: "Page not found",
    type: "ghost",
  },
  offline: {
    description: "Check your internet connection.",
    icon: <WifiOff />,
    key: "offline",
    layout: "inline",
    title: "You’re offline",
    tone: "warning",
    type: "subtle",
  },
  "session-expired": {
    description: "Sign in again to continue.",
    icon: <LogIn />,
    key: "sessionExpired",
    title: "Your session expired",
    type: "glass",
  },
  unavailable: {
    announcement: "alert",
    description: "Please try again later.",
    icon: <CircleAlert />,
    key: "unavailable",
    title: "This page is unavailable",
    tone: "error",
    type: "glass",
  },
} satisfies Record<string, PageStatePreset>;

export type PageStateVariant = keyof typeof presets;
export type PageStateLayout = ViewStateLayout;
export type PageStateProps = Omit<ViewStateProps, "title"> & {
  variant: PageStateVariant;
  /** Override the localized title. Other ViewState props also override the preset. */
  title?: string;
};

/** A localized ViewState preset. The app supplies links, retry handlers and other actions. */
export function PageState({ variant, ...overrides }: PageStateProps) {
  const text = useUiText("pageState");
  const preset: PageStatePreset = presets[variant];
  const { key, title, description, eyebrow, headingRole, layout = "page", ...defaults } = preset;
  const { layout: resolvedLayout = layout, ...props } = overrides;
  return (
    <ViewState
      announcement="status"
      data-slot="page-state"
      data-variant={variant}
      {...defaults}
      description={text(`${key}Description`, description)}
      eyebrow={text(`${key}Eyebrow`, eyebrow ?? "")}
      headingRole={isLocalLayout(resolvedLayout) ? undefined : headingRole}
      layout={resolvedLayout}
      title={text(`${key}Title`, title)}
      {...props}
    />
  );
}
