"use client";

import { Moon, Sun } from "lucide-react";

import { Button } from "../../../actions/button";
import { DecorativeIcon } from "../../../icons/DecorativeIcon";
import { useAppearanceText } from "../../appearance/appearance-text";
import { useThemeControls } from "../../providers/theme-provider/theme-context";

export type ThemeModeToggleProps = {
  className?: string;
  /** Override the translated action name and title. */
  label?: string;
};

/** Switch between light and dark with one button. Use ThemeModeSwitch to offer System too. */
export function ThemeModeToggle({ className, label }: ThemeModeToggleProps) {
  const { mode, toggle } = useThemeControls();
  const text = useAppearanceText();
  const title = label ?? (mode === "dark" ? text.lightTheme : text.darkTheme);

  return (
    <Button
      aria-label={title}
      className={className}
      onClick={toggle}
      size="icon-lg"
      title={title}
      type="button"
      variant="ghost"
    >
      {/* CSS selects the icon before the client knows the visitor's mode. */}
      <DecorativeIcon className="dark:hidden" icon={Moon} />
      <DecorativeIcon className="hidden dark:block" icon={Sun} />
    </Button>
  );
}
