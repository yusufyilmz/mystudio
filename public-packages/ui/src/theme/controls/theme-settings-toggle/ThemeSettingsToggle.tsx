"use client";

import "./theme-settings.css";

import { useId, useState } from "react";

import { Moon, Palette, Sun, SwatchBook } from "lucide-react";

import { Button } from "../../../actions/button";
import { Dialog, DialogContent, DialogTrigger } from "../../../overlays/dialog";
import { AppearanceOptions } from "../../appearance";
import { useAppearanceText } from "../../appearance/appearance-text";
import type { CompanionSettingsLabels } from "../../appearance/CompanionSettings";
import { ThemeContext, useThemeControls } from "../../providers";

export type ThemeSettingsToggleOptions = {
  companionLabels?: CompanionSettingsLabels;
  labels?: { light: string; dark: string };
};

/** Open quick theme actions and the appearance settings dialog. */
export function ThemeSettingsToggle({
  companionLabels,
  labels: hostLabels,
}: ThemeSettingsToggleOptions) {
  const controls = useThemeControls();
  const text = useAppearanceText();
  const labels = hostLabels ?? { dark: text.darkTheme, light: text.lightTheme };
  const { mode, toggle } = controls;
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);
  const actionsId = useId();

  return (
    <ThemeContext.Provider value={controls}>
      <Dialog onOpenChange={setOpen} open={open}>
        <div className="appearance-launcher" data-expanded={expanded || undefined}>
          <Button
            aria-controls={actionsId}
            aria-expanded={expanded}
            className="theme-toggle pr-0.5"
            onClick={() => setExpanded((value) => !value)}
            size="icon-lg"
            tooltip={text.appearanceControls}
            type="button"
            variant="neutral"
          >
            <Palette size={18} />
          </Button>
          <div className="appearance-quick-actions" id={actionsId}>
            <Button
              className={"theme-toggle"}
              onClick={toggle}
              size="icon-lg"
              tooltip={mode === "dark" ? labels.light : labels.dark}
              type="button"
              variant="neutral"
            >
              {mode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
            <DialogTrigger asChild>
              <Button
                className="theme-toggle"
                size="icon-lg"
                tooltip={text.themeSettings}
                type="button"
                variant="neutral"
              >
                <SwatchBook aria-hidden="true" size={18} />
              </Button>
            </DialogTrigger>
          </div>
        </div>

        <DialogContent
          bodyClassName="min-h-0 overflow-y-auto rounded-none bg-none p-0"
          className="portfolio-appearance-dialog"
          closeLabel={text.close}
          description={text.dialogDescription}
          title={text.dialogTitle}
        >
          <AppearanceOptions companionLabels={companionLabels} />
        </DialogContent>
      </Dialog>
    </ThemeContext.Provider>
  );
}
