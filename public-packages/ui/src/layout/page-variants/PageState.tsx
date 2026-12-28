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

type PageStatePreset = Omit<ViewStateProps, "title"> & { key: string };

const presets = {
  "load-error": {
    announcement: "alert",
    icon: <CircleAlert />,
    key: "loadError",
    tone: "error",
    type: "elevated",
  },
  loading: {
    key: "loading",
    loading: true,
    type: "ghost",
  },
  "no-access": {
    icon: <ShieldX />,
    key: "noAccess",
    type: "elevated",
  },
  "no-results": {
    icon: <Search />,
    key: "noResults",
    layout: "inline",
    type: "ghost",
  },
  "not-found": {
    headingSize: "lg",
    icon: <Compass />,
    key: "notFound",
    type: "ghost",
  },
  offline: {
    icon: <WifiOff />,
    key: "offline",
    layout: "inline",
    tone: "warning",
    type: "subtle",
  },
  "session-expired": {
    icon: <LogIn />,
    key: "sessionExpired",
    type: "glass",
  },
  unavailable: {
    announcement: "alert",
    icon: <CircleAlert />,
    key: "unavailable",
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
          {labels?.goBack ?? text("goBack")}
        </Button>
      )}
      <Button
        className={signInHref ? "h-auto min-h-11" : recoveryButton}
        size={signInHref ? "md" : "lg"}
        startIcon={<House />}
        variant={signInHref ? "primary" : "outline"}
        {...(onHome ? { onClick: onHome } : { href: homeHref })}
      >
        {labels?.goHome ?? text("goHome")}
      </Button>
      {signInHref && (
        <Button
          className="h-auto min-h-11"
          href={signInHref}
          size="lg"
          startIcon={<LogIn />}
          variant="outline"
        >
          {labels?.signIn ?? text("signIn")}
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
  const { key, headingSize, layout = "page", ...defaults } = preset;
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
      description={text(`${key}Description`)}
      eyebrow={text(`${key}Eyebrow`)}
      headingSize={local ? undefined : headingSize}
      layout={resolvedLayout}
      title={text(`${key}Title`)}
      {...props}
    />
  );
}
