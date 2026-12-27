"use client";

import { useState } from "react";

import { ToggleGroup as Primitive } from "radix-ui";

import { cn } from "../../styles/cn";
import { toggleBase } from "../toggle/styles";
import { RadioChoices } from "./RadioChoices";
import type {
  RequiredToggleGroupProps,
  ToggleButtonsProps,
  ToggleGroupItemProps,
  ToggleGroupProps,
} from "./types";

/** Single allows clearing, multiple toggles independently, and required keeps one option selected. */
export function ToggleGroup(props: ToggleGroupProps) {
  return props.type === "required" ? <RequiredChoices {...props} /> : <ToggleButtons {...props} />;
}
function RequiredChoices({
  type: _type,
  presentation = "segmented",
  "data-slot": slot = "toggle-group",
  options,
  defaultValue,
  value,
  onValueChange,
  ...props
}: RequiredToggleGroupProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value);
  const selected = value ?? internal;

  const select = (next: string) => {
    if (props.disabled || next === selected) return;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  if (presentation === "buttons") {
    // Multiple mode keeps pressed-button semantics. Only the newest choice stays selected.
    return (
      <ToggleButtons
        aria-label={props["aria-label"]}
        className={props.className}
        data-slot={slot}
        disabled={props.disabled}
        onValueChange={(values) => {
          const next = values.at(-1);
          if (next !== undefined) select(next);
        }}
        orientation="horizontal"
        role="group"
        type="multiple"
        value={selected === undefined ? [] : [selected]}
      >
        {options.map((option) => (
          <ToggleGroupItem
            data-selected={option.value === selected || undefined}
            disabled={option.disabled}
            key={option.value}
            value={option.value}
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleButtons>
    );
  }
  return (
    <RadioChoices
      data-slot={slot}
      options={options}
      select={select}
      value={selected ?? ""}
      {...props}
    />
  );
}

function ToggleButtons({
  className,
  size = "default",
  variant = "default",
  ...props
}: ToggleButtonsProps) {
  return (
    <Primitive.Root
      className={cn(
        "group/toggle-group inline-flex w-fit min-w-0 max-w-full flex-wrap items-stretch gap-1 rounded-lg border border-border bg-card p-1",
        variant === "outline" && "bg-muted/55",
        props.disabled && "opacity-50",
        className,
      )}
      data-disabled={props.disabled || undefined}
      data-size={size}
      data-slot="toggle-group"
      data-variant={variant}
      {...props}
    />
  );
}

export function ToggleGroupItem({ className, ...props }: ToggleGroupItemProps) {
  return (
    <Primitive.Item
      className={cn(
        toggleBase,
        "min-h-9 flex-auto rounded-md px-sm py-1.5 text-center leading-snug wrap-anywhere text-foreground focus-visible:z-10 data-[state=on]:border-primary data-[state=on]:bg-muted",
        "group-data-disabled/toggle-group:disabled:opacity-100 group-data-[size=sm]/toggle-group:min-h-8 group-data-[size=lg]/toggle-group:min-h-10",
        className,
      )}
      data-slot="toggle-group-item"
      {...props}
    />
  );
}
