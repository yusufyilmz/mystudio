"use client";
import { useLayoutEffect, useRef, useState } from "react";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";

import { cn } from "../../styles/cn";
import type { RequiredSelection } from "./types";

type Box = { left: number; top: number; width: number; height: number };

/**
 * A row of mutually exclusive choices, such as a filter. One segment is always selected and a
 * raised indicator slides under it. Arrow keys move the selection; Tab leaves the group.
 * The indicator slides with a CSS transition that the motion preference can switch off.
 */
export function RadioChoices({
  options,
  value: current,
  select,
  "aria-label": ariaLabel,
  "data-slot": slot,
  name,
  disabled,
  className,
}: Pick<RequiredSelection, "options" | "aria-label" | "data-slot" | "disabled" | "className"> & {
  value: string;
  select: (next: string) => void;
  name?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const items = useRef(new Map<string, HTMLButtonElement>());
  const [box, setBox] = useState<Box | null>(null);

  // Measure the selected segment so the indicator can sit under it. Runs before paint.
  useLayoutEffect(() => {
    const measure = () => {
      const node = items.current.get(current);
      setBox((previous) => {
        if (!node) return null;
        const left = node.offsetLeft;
        const width = node.offsetWidth;
        const top = node.offsetTop;
        const height = node.offsetHeight;
        return previous &&
          previous.left === left &&
          previous.width === width &&
          previous.top === top &&
          previous.height === height
          ? previous
          : { height, left, top, width };
      });
    };
    measure();
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    for (const option of options) {
      const item = items.current.get(option.value);
      if (item) observer.observe(item);
    }
    return () => observer.disconnect();
  }, [current, options]);

  return (
    <RadioGroupPrimitive.Root
      aria-label={ariaLabel}
      className={cn(
        "relative inline-flex max-w-full flex-wrap items-stretch gap-0.5 rounded-lg bg-muted p-0.75",
        className,
      )}
      data-slot={slot}
      disabled={disabled}
      name={name}
      onValueChange={select}
      orientation="horizontal"
      ref={rootRef}
      value={current}
    >
      {box ? (
        <span
          aria-hidden
          className="absolute rounded-md bg-card shadow-xs motion-safe:transition-[left,top,width,height] ease-(--ease-in-out) [transition-duration:calc(var(--transition-fast)*var(--motion-scale,1))]"
          data-slot="toggle-group-indicator"
          style={box}
        />
      ) : null}
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          className="relative z-10 inline-flex min-h-8 min-w-0 max-w-full cursor-pointer items-center justify-center rounded-md px-sm py-1 text-center text-[13px] leading-snug font-normal wrap-anywhere whitespace-normal text-muted-foreground hover:text-foreground data-[state=unchecked]:hover:bg-card/60 data-[state=checked]:font-medium outline-none select-none focus-visible:outline-2 focus-visible:outline-ring data-[state=checked]:text-foreground disabled:pointer-events-none disabled:opacity-50"
          data-slot="toggle-group-item"
          disabled={option.disabled}
          key={option.value}
          ref={(node) => {
            if (node) items.current.set(option.value, node);
            else items.current.delete(option.value);
          }}
          value={option.value}
        >
          {option.label}
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}
