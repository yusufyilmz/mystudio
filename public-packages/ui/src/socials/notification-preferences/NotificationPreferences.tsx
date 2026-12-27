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
  if (props.requiresHomeScreen)
    return uiText(
      "installHelp",
      "On iPhone or iPad, open the browser’s Share menu, choose Add to Home Screen, and open the installed app. Then enable notifications here.",
    );
  if (props.permission === "denied")
    return uiText(
      "permissionDenied",
      "Notifications are blocked. Allow notifications in your browser settings, then try again.",
    );
  if (!props.supported) return uiText("unsupported", "Browser push is unavailable on this device.");
  if (!props.configured)
    return uiText("notConfigured", "Background notifications have not been configured yet.");
  return undefined;
}

function permissionLabel(permission: string, uiText: ReturnType<typeof useUiText>) {
  switch (permission) {
    case "default":
      return uiText("askFirst", "Ask first");
    case "granted":
      return uiText("allowed", "Allowed");
    case "denied":
      return uiText("blocked", "Blocked");
    case "unsupported":
      return uiText("unavailable", "Unavailable");
    default:
      return permission;
  }
}

const success = {
  allow: "Open-app reminders allowed on this device.",
  disable: "Notifications disabled on this device.",
  enable: "Notifications enabled on this device.",
  install: "Installation prompt opened.",
  test: "Test sent. Check this device for the notification.",
};
type Action = keyof typeof success;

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
      setFeedback({ failed: false, title: uiText(action, success[action]) });
    } catch {
      setFeedback({
        failed: true,
        title: uiText(
          "couldNotCompleteRequest",
          "Could not complete the request. Please try again.",
        ),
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
      aria-label={uiText("notificationsDevice", "Notifications on this device")}
      className="grid w-full min-w-0 max-w-[440px] grid-cols-1 gap-md rounded-xl border border-border bg-card p-md text-sm text-card-foreground shadow-sm"
      data-slot="notification-preferences"
    >
      <header className="flex items-start gap-sm">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-lighter text-primary">
          <Bell aria-hidden="true" className="size-5" />
        </span>
        <div className="grid min-w-0 gap-xs">
          <h3 className="text-base leading-tight font-semibold">
            {uiText("notificationsDevice", "Notifications on this device")}
          </h3>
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
          {uiText("browserPermission", "Browser permission")}
          <Badge className="ms-auto" variant="secondary">
            {permissionLabel(props.permission, uiText)}
          </Badge>
        </p>
        <p className="flex items-center gap-s">
          <Smartphone aria-hidden="true" className="size-4 shrink-0" />
          {props.enabled
            ? uiText("deviceSubscribed", "This device is subscribed.")
            : uiText("deviceNotSubscribed", "This device is not subscribed.")}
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
              {uiText("sendTestNotification", "Send test notification")}
            </Button>
            <Button
              disabled={busy}
              loading={pending === "disable"}
              onClick={() => run("disable", props.onDisable)}
              variant="outline"
            >
              <BellOff aria-hidden="true" />
              {uiText("disableDevice", "Disable this device")}
            </Button>
          </>
        ) : (
          <Button
            className="basis-full"
            disabled={busy || enableBlocked}
            loading={pending === "enable"}
            loadingLabel={uiText("enablingNotifications", "Enabling notifications…")}
            onClick={() => run("enable", props.onEnable)}
            variant={enableBlocked ? "ghost" : "primary"}
          >
            <BellPlus aria-hidden="true" />
            {uiText("enableNotificationsDevice", "Enable notifications on this device")}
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
            {uiText("allowOpenAppReminders", "Allow open-app reminders")}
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
            {uiText("installApp", "Install app")}
          </Button>
        )}
      </div>
    </section>
  );
}
