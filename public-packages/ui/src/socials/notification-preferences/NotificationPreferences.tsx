"use client";

import { useState } from "react";

import {
  Bell,
  BellOff,
  BellPlus,
  BellRing,
  Download,
  Globe,
  Info,
  Smartphone,
  Volume2,
} from "lucide-react";

import { Button } from "../../actions/button";
import { Alert } from "../../feedback/alert";
import { Badge } from "../../feedback/badge";
import { useUiText } from "../../layout/locale";
import type { NotificationPreferencesProps } from "./types";

function guidance(props: NotificationPreferencesProps, uiText: ReturnType<typeof useUiText>) {
  if (props.requiresHomeScreen) return uiText("installHelp");
  if (props.permission === "denied") return uiText("permissionDenied");
  if (!props.supported) return uiText("unsupported");
  if (!props.configured) return uiText("notConfigured");
  return undefined;
}

function permissionLabel(permission: string, uiText: ReturnType<typeof useUiText>) {
  switch (permission) {
    case "default":
      return uiText("askFirst");
    case "granted":
      return uiText("allowed");
    case "denied":
      return uiText("blocked");
    case "unsupported":
      return uiText("unavailable");
    default:
      return permission;
  }
}

type Action = "allow" | "disable" | "enable" | "install" | "test";

/** The host supplies device state and rejects actions that did not complete. */
export function NotificationPreferences(props: NotificationPreferencesProps) {
  const uiText = useUiText("notificationPreferences");

  const [pending, setPending] = useState<Action>();
  const [feedback, setFeedback] = useState<{ failed: boolean; title: string }>();
  const help = guidance(props, uiText);
  const busy = Boolean(props.disabled || pending);
  async function run(action: Action, task: () => Promise<unknown>) {
    if (busy) return;
    setFeedback(undefined);
    setPending(action);
    try {
      const result = await task();
      if (action === "install" && result === "dismissed") return;
      if (result === false || result === "unavailable") throw new Error();
      setFeedback({ failed: false, title: uiText(action) });
    } catch {
      setFeedback({
        failed: true,
        title: uiText("couldNotCompleteRequest"),
      });
    } finally {
      setPending(undefined);
    }
  }
  const foreground = props.onAllowForeground;
  const showForeground = foreground && props.permission === "default" && !props.requiresHomeScreen;
  const enableBlocked = Boolean(help) || props.permission === "unsupported";
  return (
    <section
      aria-label={uiText("notificationsDevice")}
      className="grid w-full min-w-0 max-w-110 grid-cols-1 gap-md rounded-xl border border-border bg-card p-md text-sm text-card-foreground shadow-sm"
      data-slot="notification-preferences"
    >
      <header className="flex items-start gap-sm">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-lighter text-primary">
          <Bell aria-hidden="true" className="size-5" />
        </span>
        <div className="grid min-w-0 gap-xs">
          <h3 className="text-base leading-tight font-semibold">{uiText("notificationsDevice")}</h3>
          <p className="text-muted-foreground">{props.liveStatus}</p>
        </div>
      </header>
      {help && (
        <p className="flex items-start gap-s rounded-lg bg-warning/10 p-sm text-warning-text">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {help}
        </p>
      )}
      <div className="grid gap-sm text-muted-foreground">
        <p className="flex flex-wrap items-center gap-s">
          <Globe aria-hidden="true" className="size-4" />
          {uiText("browserPermission")}
          <Badge className="ms-auto" variant="secondary">
            {permissionLabel(props.permission, uiText)}
          </Badge>
        </p>
        <p className="flex items-center gap-s">
          <Smartphone aria-hidden="true" className="size-4 shrink-0" />
          {props.enabled ? uiText("deviceSubscribed") : uiText("deviceNotSubscribed")}
        </p>
      </div>
      {feedback && (
        <Alert title={feedback.title} variant={feedback.failed ? "destructive" : "default"} />
      )}
      <div
        aria-busy={Boolean(pending)}
        className="flex flex-wrap gap-s border-t border-border pt-md [&>button]:h-auto [&>button]:min-h-10 [&>button]:min-w-0 [&>button]:grow [&>button]:gap-s [&>button]:py-s [&>button]:whitespace-normal"
      >
        {props.enabled ? (
          <>
            <Button
              disabled={
                busy ||
                !props.supported ||
                props.permission !== "granted" ||
                props.requiresHomeScreen
              }
              loading={pending === "test"}
              onClick={() => run("test", props.onTest)}
              variant="primary"
            >
              <BellRing aria-hidden="true" />
              {uiText("sendTestNotification")}
            </Button>
            <Button
              disabled={busy}
              loading={pending === "disable"}
              onClick={() => run("disable", props.onDisable)}
              variant="outline"
            >
              <BellOff aria-hidden="true" />
              {uiText("disableDevice")}
            </Button>
          </>
        ) : (
          <Button
            className="basis-full"
            disabled={busy || enableBlocked}
            loading={pending === "enable"}
            loadingLabel={uiText("enablingNotifications")}
            onClick={() => run("enable", props.onEnable)}
            variant={enableBlocked ? "ghost" : "primary"}
          >
            <BellPlus aria-hidden="true" />
            {uiText("enableNotificationsDevice")}
          </Button>
        )}
        {showForeground && (
          <Button
            disabled={busy}
            loading={pending === "allow"}
            onClick={() => run("allow", foreground)}
            variant={enableBlocked && !props.enabled ? "primary" : "outline"}
          >
            <Volume2 aria-hidden="true" />
            {uiText("allowOpenAppReminders")}
          </Button>
        )}
        {props.canInstall && !props.installed && (
          <Button
            disabled={busy}
            loading={pending === "install"}
            onClick={() => run("install", props.onInstall)}
            variant="outline"
          >
            <Download aria-hidden="true" />
            {uiText("installApp")}
          </Button>
        )}
      </div>
    </section>
  );
}
