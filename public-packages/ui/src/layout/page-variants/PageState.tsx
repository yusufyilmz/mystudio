"use client";

import {
  ArrowLeft,
  CircleAlert,
  Compass,
  House,
  LogIn,
  Search,
  ShieldX,
  WifiOff,
} from "lucide-react";

import { Button } from "../../actions/button";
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
    headingSize: "lg",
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
export type PageStateActionsProps = {
  labels?: { goBack?: string; goHome?: string; signIn?: string };
  homeHref?: string;
  /** Supply a sign-in URL to show Home and Sign in instead of Back and Home. */
  signInHref?: string;
  onBack?: () => void;
  /** Use a router action in place of the Home link. */
  onHome?: () => void;
};

const recoveryButton = "h-auto min-h-11 gap-xs bg-card px-sm";

/** Shared recovery controls for page states and app router adapters. */
export function PageStateActions({
  labels,
  homeHref = "/",
  signInHref,
  onBack = () => window.history.back(),
  onHome,
}: PageStateActionsProps) {
  const text = useUiText("pageState");
  return (
    <>
      {!signInHref && (
        <Button
          className={recoveryButton}
          onClick={onBack}
          size="lg"
          startIcon={<ArrowLeft className="rtl:rotate-180" />}
          type="button"
          variant="outline"
        >
          {labels?.goBack ?? text("goBack", "Go Back")}
        </Button>
      )}
      <Button
        className={signInHref ? "h-auto min-h-11" : recoveryButton}
        size={signInHref ? "md" : "lg"}
        startIcon={<House />}
        variant={signInHref ? "primary" : "outline"}
        {...(onHome ? { onClick: onHome } : { href: homeHref })}
      >
        {labels?.goHome ?? text("goHome", "Go Home")}
      </Button>
      {signInHref && (
        <Button
          className="h-auto min-h-11"
          href={signInHref}
          size="lg"
          startIcon={<LogIn />}
          variant="outline"
        >
          {labels?.signIn ?? text("signIn", "Sign in")}
        </Button>
      )}
    </>
  );
}

export type PageStateProps = Omit<ViewStateProps, "title"> & {
  variant: PageStateVariant;
  /** Configure recovery navigation on full pages. Custom actions take precedence. */
  defaultActions?: PageStateActionsProps | false;
  /** Override the localized title. Other ViewState props also override the preset. */
  title?: string;
};

/** A localized ViewState preset with default recovery actions for full-page errors. */
export function PageState({ variant, defaultActions, ...overrides }: PageStateProps) {
  const text = useUiText("pageState");
  const preset: PageStatePreset = presets[variant];
  const { key, title, description, eyebrow, headingSize, layout = "page", ...defaults } = preset;
  const { layout: resolvedLayout = layout, actions, ...props } = overrides;
  const local = isLocalLayout(resolvedLayout);
  const showRecovery =
    !local && variant !== "loading" && variant !== "no-results" && defaultActions !== false;
  return (
    <ViewState
      actions={
        actions === undefined && showRecovery ? <PageStateActions {...defaultActions} /> : actions
      }
      announcement="status"
      data-slot="page-state"
      data-variant={variant}
      {...defaults}
      description={text(`${key}Description`, description)}
      eyebrow={text(`${key}Eyebrow`, eyebrow ?? "")}
      headingSize={local ? undefined : headingSize}
      layout={resolvedLayout}
      title={text(`${key}Title`, title)}
      {...props}
    />
  );
}
