"use client";

import "./theme-settings.css";

import { type ComponentProps, type ReactElement, useEffect, useId, useRef, useState } from "react";

import { Monitor, Moon, Palette, Sun } from "lucide-react";

import { Button } from "../../../actions/button";
import { useUiText } from "../../../layout/locale";
import { Dialog, DialogContent, DialogTrigger } from "../../../overlays/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../overlays/tooltip";
import { AppearanceOptions } from "../../appearance";
import { useAppearanceText } from "../../appearance/appearance-text";
import type { CompanionSettingsLabels } from "../../appearance/CompanionSettings";
import { ThemeContext, useThemeControls } from "../../providers";

const modes = ["system", "dark", "light"] as const;
const modeIcons = { dark: Moon, light: Sun, system: Monitor };

function ThemeAction({ label, ...props }: ComponentProps<"button"> & { label: string }) {
  return (
    <Tooltip disableHoverableContent>
      <TooltipTrigger asChild>
        <Button
          {...props}
          aria-label={label}
          className="theme-toggle"
          size="icon-lg"
          type="button"
          variant="ghost"
        />
      </TooltipTrigger>
      <TooltipContent side="left">{label}</TooltipContent>
    </Tooltip>
  );
}

export type ThemeSettingsToggleOptions = {
  companionLabels?: CompanionSettingsLabels;
  labels?: { light: string; dark: string };
};

/** Open quick theme actions and the appearance settings dialog. */
export function ThemeSettingsToggle({
  companionLabels,
  labels: hostLabels,
  trigger: directTrigger,
}: ThemeSettingsToggleOptions & {
  /** Open the dialog immediately when a separate theme mode control is present. */
  trigger?: ReactElement;
}) {
  const controls = useThemeControls();
  const text = useAppearanceText();
  const labels = hostLabels ?? { dark: text.darkTheme, light: text.lightTheme };
  const modeText = useUiText("themeModeSwitch");
  const { defaultMode, mode, preferences } = controls;
  const current = preferences.activeMode ?? defaultMode ?? mode;
  const resolvedLabel = mode === "dark" ? modeText("dark", "Dark") : modeText("light", "Light");
  const CurrentIcon = modeIcons[mode];
  const leaveTimer = useRef<number | undefined>(undefined);
  const launcher = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [quickActions, setQuickActions] = useState<"hover" | "open" | null>(null);
  const expanded = quickActions !== null;
  const [open, setOpen] = useState(false);
  const actionsId = useId();

  useEffect(() => {
    if (!expanded) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !launcher.current?.contains(event.target)) {
        setQuickActions(null);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (launcher.current?.contains(document.activeElement)) trigger.current?.focus();
      setQuickActions(null);
    }
    document.addEventListener("pointerdown", dismiss);
    // Close the whole launcher before an open tooltip consumes Escape.
    document.addEventListener("keydown", handleEscape, true);
    return () => {
      window.clearTimeout(leaveTimer.current);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", handleEscape, true);
    };
  }, [expanded]);

  return (
    <ThemeContext.Provider value={controls}>
      <Dialog
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setQuickActions(null);
        }}
        open={open}
      >
        {directTrigger ? (
          <DialogTrigger asChild>{directTrigger}</DialogTrigger>
        ) : (
          <div
            className="appearance-launcher"
            data-expanded={expanded || undefined}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setQuickActions(null);
            }}
            onPointerEnter={(event) => {
              window.clearTimeout(leaveTimer.current);
              if (!open && event.pointerType === "mouse")
                setQuickActions((state) => state ?? "hover");
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "mouse") return;
              // Allow the pointer to cross from the trigger to the floating actions.
              leaveTimer.current = window.setTimeout(() => {
                if (!launcher.current?.querySelector(".appearance-quick-actions :focus-visible")) {
                  setQuickActions(null);
                }
              }, 100);
            }}
            ref={launcher}
          >
            <Button
              aria-controls={actionsId}
              aria-description={
                current === "system"
                  ? [modeText("system", "System"), resolvedLabel].join(", ")
                  : resolvedLabel
              }
              aria-expanded={expanded}
              aria-label={text.appearanceControls}
              className="theme-toggle"
              data-mode-choice={current}
              onClick={() => setQuickActions((state) => (state === "open" ? null : "open"))}
              ref={trigger}
              size="icon-lg"
              type="button"
              variant="ghost"
            >
              {/* The page bootstrap applies the saved color scheme before React reads the store. */}
              {defaultMode && !preferences.activeMode ? (
                <>
                  <Moon aria-hidden className="hidden dark:block" size={18} />
                  <Sun aria-hidden className="dark:hidden" size={18} />
                </>
              ) : (
                <CurrentIcon aria-hidden size={18} />
              )}
              {current === "system" && <Monitor aria-hidden className="theme-system-badge" />}
            </Button>
            <div className="appearance-quick-actions" id={actionsId}>
              {expanded && (
                <>
                  {modes
                    .filter((next) => next !== current)
                    .map((next) => {
                      const Icon = modeIcons[next];
                      return (
                        <ThemeAction
                          key={next}
                          label={next === "system" ? text.systemTheme : labels[next]}
                          onClick={() => {
                            preferences.setMode(next);
                            setQuickActions(null);
                            trigger.current?.focus({ preventScroll: true });
                          }}
                        >
                          <Icon aria-hidden size={18} />
                        </ThemeAction>
                      );
                    })}
                  <DialogTrigger asChild>
                    <ThemeAction label={text.themeSettings}>
                      <Palette aria-hidden size={18} />
                    </ThemeAction>
                  </DialogTrigger>
                </>
              )}
            </div>
          </div>
        )}

        <DialogContent
          bodyClassName="min-h-0 overflow-y-auto rounded-none bg-none p-0"
          className="portfolio-appearance-dialog"
          closeLabel={text.close}
          description={text.dialogDescription}
          onCloseAutoFocus={(event) => {
            if (directTrigger) return;
            event.preventDefault();
            trigger.current?.focus();
          }}
          title={text.dialogTitle}
        >
          <AppearanceOptions companionLabels={companionLabels} />
        </DialogContent>
      </Dialog>
    </ThemeContext.Provider>
  );
}
