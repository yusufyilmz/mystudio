"use client";

import { useState } from "react";

import { Check, ChevronDown, Globe } from "lucide-react";

import { Button } from "../../actions/button";
import { useUiText } from "../../layout/locale";
import { FloatingPanel, FloatingPanelRadioGroup } from "../../overlays/floating-panel";
import { MenuItem } from "../../overlays/menu-item";
import { cn } from "../../styles/cn";
import { navigationMenuShadow } from "../menu-styles";

export type LanguageSelectorOption = {
  value: string;
  label: string;
  /** Optional short code for the compact control. */
  code?: string;
};

type LanguageSelectorCommon = {
  /** Text identifying the language selector. */
  label?: string;
  options: LanguageSelectorOption[];
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  /** Button style for the compact trigger. */
  variant?: "outline" | "ghost";
};

export type LanguageSelectorProps = LanguageSelectorCommon &
  (
    | { presentation?: "field"; value: string; defaultValue?: never }
    | { presentation: "compact"; value?: string; defaultValue?: string }
  );

/** Select an interface language. Locale persistence and navigation belong to the host. */
export function LanguageSelector({
  label: labelProp,
  presentation = "field",
  value,
  defaultValue,
  options,
  onValueChange,
  disabled = false,
  className,
  variant = "outline",
}: LanguageSelectorProps) {
  const uiText = useUiText("languageSelector");
  const label = labelProp === undefined ? uiText("language", "Language") : labelProp;

  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value);
  const selected = value ?? internal;
  const current = options.find((option) => option.value === selected);
  const compact = presentation === "compact";
  if (compact && !options.length) return null;
  const currentLabel =
    current?.code && !current.label.split(/\s+/).includes(current.code)
      ? `${current.code} · ${current.label}`
      : current?.label;

  return (
    <FloatingPanel
      align={compact ? "start" : "end"}
      aria-label={label}
      className={cn(
        navigationMenuShadow,
        compact ? "rounded-lg" : "min-w-(--radix-dropdown-menu-trigger-width)",
      )}
      mode="menu"
      trigger={
        compact ? (
          <Button
            aria-label={currentLabel ? `${label}: ${currentLabel}` : label}
            className={className}
            disabled={disabled}
            size="lg"
            variant={variant}
          >
            <Globe aria-hidden="true" />
            <span className="inline-flex items-center gap-1" data-slot="language-details">
              {current?.code}
              <ChevronDown aria-hidden="true" className="size-3" />
            </span>
          </Button>
        ) : (
          <Button
            className={cn(
              "inline-flex h-14 w-50 min-w-0 items-center justify-between gap-s rounded-lg border border-border bg-card px-sm py-s text-left text-foreground outline-none cursor-pointer transition-colors motion-duration-fast hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-muted disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
              className,
            )}
            data-slot="language-selector"
            disabled={disabled}
            type="button"
          >
            <span className="flex min-w-0 flex-col leading-normal">
              <span className="text-xs text-muted-foreground">{label}</span>
              <span className="truncate text-base">{current?.label ?? value}</span>
            </span>
            <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-foreground" />
          </Button>
        )
      }
    >
      {compact ? (
        <FloatingPanelRadioGroup
          onValueChange={(next) => {
            if (disabled || next === selected) return;
            if (value === undefined) setInternal(next);
            onValueChange?.(next);
          }}
          value={selected}
        >
          {options.map((option) => (
            <MenuItem
              className="[&_svg]:text-primary"
              endIcon={<span className="text-xs text-muted-foreground">{option.code}</span>}
              indicator="trailing-check"
              key={option.value}
              kind="radio"
              value={option.value}
            >
              {option.label}
            </MenuItem>
          ))}
        </FloatingPanelRadioGroup>
      ) : (
        options.map((option) => (
          <MenuItem
            className="[&_svg]:text-primary"
            endIcon={option.value === selected && <Check className="size-4" />}
            key={option.value}
            onSelect={() => {
              if (!disabled) onValueChange?.(option.value);
            }}
          >
            {option.label}
          </MenuItem>
        ))
      )}
    </FloatingPanel>
  );
}
