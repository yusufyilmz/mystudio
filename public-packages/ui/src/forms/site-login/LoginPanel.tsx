"use client";

import "./auth-login.css";

import { type ReactNode, useState } from "react";
import { useFormStatus } from "react-dom";

import { ArrowUpRight, Eye, EyeOff, FileText, LockKeyhole, LogIn } from "lucide-react";

import { Button } from "../../actions/button";
import { Card } from "../../cards/card";
import { Alert } from "../../feedback/alert";
import { DecorativeIcon } from "../../icons/DecorativeIcon";
import { GoogleIcon } from "../../icons/GoogleIcon";
import { Background } from "../../layout/background";
import { useUiText } from "../../layout/locale";
import { Separator } from "../../layout/separator";
import { cn } from "../../styles/cn";
import { Eyebrow } from "../../typography/eyebrow";
import { Input } from "../input";
import { Label } from "../label";
import { LoginEditorialLights, LoginGrain, LoginMesh } from "./LoginLights";
import { loginLabels } from "./labels";

// The browser accepts "name@host", which no account here can have.
const emailShape = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailErrorId = "login-email-error";

function LoginVisualPreview() {
  return (
    <div aria-hidden="true" className="login-preview-stage">
      <div className="login-preview-portfolio">
        <div className="login-preview-browser">
          <span />
          <span />
          <span />
        </div>
        <div className="login-preview-profile">
          <span className="login-preview-avatar" />
          <span className="login-preview-lines" />
        </div>
        <div className="login-preview-projects">
          <span />
          <span />
        </div>
      </div>
      <div className="login-preview-cv">
        <FileText size={22} />
        <span>CV</span>
        <span className="login-preview-lines" />
      </div>
    </div>
  );
}

function GoogleSignInButton({
  busy,
  showIcon,
  label,
}: {
  busy: boolean;
  showIcon: boolean;
  label: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      appearance="glass"
      className="min-h-10 w-full"
      disabled={busy || pending}
      hoverEffect="lift"
      type="submit"
      variant="outline"
    >
      {showIcon && <GoogleIcon />}
      {label}
    </Button>
  );
}

/** The sign-in card beside the app's own headline and illustration. */
function BrandedLogin({
  animateVisual,
  visual,
  brand,
  brandActions,
  copy,
  footnote,
  panel,
  showBrandRow,
}: {
  animateVisual: boolean;
  visual?: ReactNode;
  brand: string;
  brandActions?: ReactNode;
  copy: typeof loginLabels;
  footnote: ReactNode;
  panel: ReactNode;
  showBrandRow: boolean;
}) {
  return (
    <div className="login-page mx-auto my-[clamp(1rem,3vh,2rem)] w-[calc(100%-2rem)] max-w-xl text-foreground min-[900px]:max-w-5xl">
      <LoginGrain />
      {showBrandRow && (
        <div className="login-brand mb-lg flex flex-wrap items-center justify-between gap-sm">
          <span className="login-brand-name flex min-w-0 items-center gap-xs text-sm font-semibold tracking-tight">
            <span className="login-brand-mark grid size-8 shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
              <ArrowUpRight aria-hidden="true" size={18} />
            </span>
            {brand}
          </span>
          {brandActions}
        </div>
      )}
      <div className="login-layout grid gap-xl min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] min-[900px]:items-center min-[900px]:gap-2xl">
        <div className="relative isolate min-w-0">
          <LoginMesh />
          {panel}
        </div>
        <aside
          aria-label={copy.access}
          className="login-visual relative isolate hidden min-w-0 content-start gap-lg min-[761px]:grid min-[900px]:order-first"
        >
          <LoginEditorialLights />
          <div className="grid gap-md">
            <LockKeyhole aria-hidden="true" className="size-8 text-primary" />
            <Eyebrow className="text-xs tracking-[0.08em]">{brand}</Eyebrow>
            <p className="max-w-md font-heading text-[clamp(2.5rem,4.5vw,3.5rem)] leading-[1.15] tracking-[-0.025em] wrap-anywhere">
              {copy.visualTitle}
            </p>
            <p className="max-w-prose text-base leading-relaxed text-muted-foreground">
              {copy.visualDescription}
            </p>
          </div>
          {visual ?? (animateVisual && <LoginVisualPreview />)}
        </aside>
      </div>
      {footnote}
    </div>
  );
}

function LoginHeading({
  description,
  dialog,
  eyebrow,
  showHeading,
  title,
}: {
  description: ReactNode;
  dialog: boolean;
  eyebrow: string;
  showHeading: boolean;
  title: ReactNode;
}) {
  const Heading = dialog ? "h2" : "h1";
  return (
    <div className={showHeading ? "grid gap-xs" : "sr-only"}>
      <Eyebrow className={cn("text-xs tracking-[0.08em]", dialog && "pe-10")}>{eyebrow}</Eyebrow>
      <Heading className="font-heading text-[clamp(1.75rem,2.5vw,2rem)] leading-[1.15] tracking-[-0.025em] wrap-anywhere">
        {title}
      </Heading>
      <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}

function LoginCard({
  backHref,
  backLabel,
  backgroundMotion,
  branded,
  children,
  contentId,
}: {
  backHref?: string;
  backLabel: string;
  backgroundMotion?: "static" | "float";
  branded: boolean;
  children: ReactNode;
  contentId: string;
}) {
  return (
    <Card
      borderEffect="beam"
      className={cn(
        "auth-login grid w-full min-w-0 content-start gap-md rounded-2xl p-lg text-card-foreground shadow-sm",
        backgroundMotion && "relative isolate overflow-hidden",
        !branded && "mx-auto my-lg max-w-md",
      )}
      id={contentId}
      layout="custom"
      surface="frosted"
    >
      {backgroundMotion && (
        <Background
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          data-login-background={backgroundMotion}
          effect="orbs"
          fill="transparent"
          radius="none"
        />
      )}
      {children}
      {backHref && (
        <Button className="w-fit" href={backHref} variant="text">
          {backLabel}
        </Button>
      )}
    </Card>
  );
}

function useLoginPanelText() {
  const uiText = useUiText("loginPanel");
  const eyebrow = uiText("eyebrow", "WELCOME BACK");
  const submitLabel = uiText("submitLabel", "Sign in");

  const backLabel = uiText("backLabel", "← Back");
  const copy = {
    ...loginLabels,
    access: uiText("access", loginLabels.access),
    email: uiText("email", loginLabels.email),
    failure: uiText("failure", loginLabels.failure),
    google: uiText("google", loginLabels.google),
    hidePassword: uiText("hidePassword", loginLabels.hidePassword),
    invalidEmail: uiText("invalidEmail", loginLabels.invalidEmail),
    invalidEmailHint: uiText("invalidEmailHint", loginLabels.invalidEmailHint),
    localFailure: uiText("localFailure", loginLabels.localFailure),
    localLogin: uiText("localLogin", loginLabels.localLogin),
    localNotice: uiText("localNotice", loginLabels.localNotice),
    orEmail: uiText("orEmail", loginLabels.orEmail),
    password: uiText("password", loginLabels.password),
    showPassword: uiText("showPassword", loginLabels.showPassword),
    signingIn: uiText("signingIn", loginLabels.signingIn),
    visualDescription: uiText("visualDescription", loginLabels.visualDescription),
    visualTitle: uiText("visualTitle", loginLabels.visualTitle),
  };
  return { backLabel, copy, eyebrow, submitLabel };
}

export function LoginPanel({
  initialError = "",
  labels,
  googleAction,
  sessionEndpoint,
  successPath,
  title,
  description,
  backHref = "/",
  contentId = "auth-content",
  layout = "page",
  brand,
  brandActions,
  showBrandRow = true,
  backgroundMotion,
  localTestEndpoint,
  animateVisual = false,
  visual,
  notice,
  showHeading = true,
  showProviderIcon = true,
  ...textOverrides
}: {
  initialError?: string;
  labels?: Partial<typeof loginLabels>;
  googleAction?: string | ((formData: FormData) => Promise<void>);
  sessionEndpoint: string;
  successPath: string;
  title: ReactNode;
  description: ReactNode;
  eyebrow?: string;
  submitLabel?: string;
  backHref?: string;
  backLabel?: string;
  contentId?: string;
  layout?: "page" | "dialog";
  brand?: string;
  brandActions?: ReactNode;
  /** Turn off when the host already shows its brand in a page header. */
  showBrandRow?: boolean;
  /** Optional Orbs artwork behind the form, static or with a decorative float. */
  backgroundMotion?: "static" | "float";
  localTestEndpoint?: string;
  animateVisual?: boolean;
  /** Optional host artwork in place of the portfolio preview. */
  visual?: ReactNode;
  notice?: ReactNode;
  showHeading?: boolean;
  showProviderIcon?: boolean;
}) {
  const defaults = useLoginPanelText();
  const {
    eyebrow = defaults.eyebrow,
    submitLabel = defaults.submitLabel,
    backLabel = defaults.backLabel,
  } = textOverrides;
  const copy = { ...defaults.copy, ...labels };
  const [submitError, showError] = useState<string>();
  const error = submitError ?? initialError;
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailIssue, setEmailIssue] = useState(false);
  const [rejected, setRejected] = useState(false);
  const emailError = `${contentId}-${emailErrorId}`;
  const dialog = layout === "dialog";
  const form = (
    <>
      <LoginHeading
        description={description}
        dialog={dialog}
        eyebrow={eyebrow}
        showHeading={showHeading}
        title={title}
      />
      {googleAction && (
        <form
          action={googleAction}
          className="google-login-form grid gap-sm"
          method={typeof googleAction === "string" ? "post" : undefined}
          onSubmit={() => {
            if (typeof googleAction === "string") {
              showError("");
              setBusy(true);
            }
          }}
        >
          <GoogleSignInButton busy={busy} label={copy.google} showIcon={showProviderIcon} />
          <div className="login-separator flex items-center gap-sm text-center text-sm text-muted-foreground">
            <Separator className="min-w-0 flex-1" />
            <span>{copy.orEmail}</span>
            <Separator className="min-w-0 flex-1" />
          </div>
        </form>
      )}
      <form
        action={sessionEndpoint}
        aria-busy={busy}
        className="grid gap-sm"
        method="post"
        onSubmit={async (event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          if (!emailShape.test(String(fields.get("email")))) {
            setEmailIssue(true);
            return;
          }
          showError("");
          setRejected(false);
          setBusy(true);
          try {
            const response = await fetch(sessionEndpoint, {
              body: JSON.stringify({
                email: fields.get("email"),
                password: fields.get("password"),
              }),
              headers: { "Content-Type": "application/json" },
              method: "POST",
            });
            if (response.ok) {
              // Stay busy while the next page loads, so the form cannot be sent twice.
              window.location.assign(successPath);
              return;
            }
            const result = await response.json().catch(() => null);
            showError(result?.error || copy.failure);
            setRejected(true);
          } catch {
            showError(copy.failure);
          }
          setBusy(false);
        }}
      >
        <div className="grid gap-xs">
          <Label className="grid gap-xs text-sm font-medium">
            {copy.email}
            <Input
              aria-describedby={emailIssue ? emailError : undefined}
              aria-invalid={emailIssue || rejected || undefined}
              autoComplete="username"
              className="h-10 text-base sm:text-sm"
              name="email"
              onChange={() => setEmailIssue(false)}
              onInvalid={(event) => {
                event.preventDefault();
                setEmailIssue(true);
              }}
              placeholder={copy.emailPlaceholder}
              required
              type="email"
            />
          </Label>
          {emailIssue && (
            <p className="text-sm text-destructive-text" id={emailError} role="alert">
              <span className="font-medium">{copy.invalidEmail}</span>{" "}
              <span className="text-muted-foreground">{copy.invalidEmailHint}</span>
            </p>
          )}
        </div>
        <div className="auth-password relative">
          <Label className="grid gap-xs text-sm font-medium">
            {copy.password}
            <Input
              aria-invalid={rejected || undefined}
              autoComplete="current-password"
              className="h-10 pe-12 text-base sm:text-sm"
              name="password"
              placeholder="••••••••"
              required
              type={showPassword ? "text" : "password"}
            />
          </Label>
          <Button
            className="absolute end-1 bottom-1"
            onClick={() => setShowPassword(!showPassword)}
            size="icon-sm"
            tooltip={showPassword ? copy.hidePassword : copy.showPassword}
            type="button"
            variant="neutral"
          >
            <DecorativeIcon icon={showPassword ? EyeOff : Eye} />
          </Button>
        </div>
        <Button
          appearance="aurora"
          className="min-h-10 w-full"
          disabled={busy}
          hoverEffect="sweep"
          type="submit"
        >
          <DecorativeIcon className="rtl:-scale-x-100" icon={LogIn} />
          {busy ? copy.signingIn : submitLabel}
        </Button>
        <div aria-live="polite" className="empty:hidden">
          {error ? <Alert title={error} variant="destructive" /> : null}
        </div>
      </form>
      {localTestEndpoint && (
        <div className="local-test-login grid gap-xs">
          <Button
            appearance="glass"
            className="min-h-10 w-full"
            disabled={busy}
            hoverEffect="lift"
            onClick={async () => {
              showError("");
              setRejected(false);
              setBusy(true);
              try {
                const response = await fetch(localTestEndpoint, { method: "POST" });
                if (response.ok) {
                  window.location.assign(successPath);
                  return;
                }
                const result = await response.json().catch(() => null);
                showError(result?.error || copy.localFailure);
              } catch {
                showError(copy.localFailure);
              }
              setBusy(false);
            }}
            type="button"
            variant="outline"
          >
            {busy ? copy.signingIn : copy.localLogin}
          </Button>
          <p className="text-xs text-muted-foreground">{copy.localNotice}</p>
        </div>
      )}
    </>
  );
  const footnote = notice && <div className="mx-auto mt-md max-w-2xl text-center">{notice}</div>;

  if (dialog && !(brand && visual)) {
    return (
      <div className="auth-login min-w-0" id={contentId}>
        <div className="grid gap-md">{form}</div>
        {footnote}
      </div>
    );
  }

  const panel = (
    <LoginCard
      backgroundMotion={backgroundMotion}
      backHref={dialog ? undefined : backHref}
      backLabel={backLabel}
      branded={Boolean(brand)}
      contentId={contentId}
    >
      {form}
    </LoginCard>
  );

  if (!brand) {
    return (
      <>
        {panel}
        {footnote}
      </>
    );
  }

  return (
    <BrandedLogin
      animateVisual={animateVisual}
      brand={brand}
      brandActions={brandActions}
      copy={copy}
      footnote={footnote}
      panel={panel}
      showBrandRow={showBrandRow}
      visual={visual}
    />
  );
}
