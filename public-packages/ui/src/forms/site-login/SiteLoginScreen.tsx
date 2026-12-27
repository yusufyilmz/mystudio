"use client";

import type { ReactNode } from "react";

import { LoginPanel } from "./LoginPanel";
import { LoginTitle } from "./LoginTitle";
import { type loginLabels, loginLegal, siteLoginText } from "./labels";

export type LoginRoutes = {
  backHref: string;
  sessionEndpoint: string;
  successPath: string;
  privacyHref: string;
  termsHref: string;
  /** Supply only when the host enables its local development login. */
  localTestEndpoint?: string;
};

function resolveLoginError(errors: Record<string, string>, error?: string) {
  return typeof error === "string" && Object.hasOwn(errors, error) ? (errors[error] ?? "") : "";
}

/** Show sign-in options and policies using app-provided routes and labels. */
export function SiteLoginScreen({
  routes,
  contentId,
  layout,
  siteText: overrides,
  legal: legalOverrides,
  labels,
  initialError,
  errorCode,
  brandActions,
  visual,
  showBrandRow,
  authFailed = false,
  googleAction,
}: {
  routes: LoginRoutes;
  contentId?: string;
  /** A host dialog supplies the frame, accessible title and close control. */
  layout?: "page" | "dialog";
  siteText?: Partial<Omit<typeof siteLoginText, "errors">> & { errors?: Record<string, string> };
  legal?: Partial<typeof loginLegal>;
  labels?: Partial<typeof loginLabels>;
  initialError?: string;
  errorCode?: string;
  brandActions?: ReactNode;
  /** Host artwork replaces the portfolio preview and enables the illustrated layout in dialogs. */
  visual?: ReactNode;
  showBrandRow?: boolean;
  authFailed?: boolean;
  googleAction?: string | ((formData: FormData) => Promise<void>);
}) {
  const siteText = {
    ...siteLoginText,
    ...overrides,
    errors: { ...siteLoginText.errors, ...overrides?.errors },
  };
  const legal = { ...loginLegal, ...legalOverrides };
  const resolvedError =
    initialError ?? resolveLoginError(siteText.errors, authFailed ? "google_failed" : errorCode);

  return (
    <LoginPanel
      animateVisual
      backHref={routes.backHref}
      backLabel={siteText.backLabel}
      brand={siteText.brand}
      brandActions={brandActions}
      contentId={contentId}
      description={siteText.description}
      eyebrow={siteText.eyebrow}
      googleAction={googleAction}
      initialError={resolvedError}
      labels={labels}
      layout={layout}
      localTestEndpoint={routes.localTestEndpoint}
      notice={
        <div className="grid gap-xs text-xs leading-relaxed text-muted-foreground">
          {googleAction && <p>{legal.googleNotice}</p>}
          <p>
            {legal.notice}{" "}
            <a
              className="rounded-sm underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href={routes.privacyHref}
            >
              {legal.privacy.title}
            </a>{" "}
            {legal.and}{" "}
            <a
              className="rounded-sm underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href={routes.termsHref}
            >
              {legal.terms.title}
            </a>
            .
          </p>
        </div>
      }
      sessionEndpoint={routes.sessionEndpoint}
      showBrandRow={showBrandRow}
      submitLabel={siteText.submitLabel}
      successPath={routes.successPath}
      title={<LoginTitle emphasis="second" lines={siteText.titleLines} />}
      visual={visual}
    />
  );
}
