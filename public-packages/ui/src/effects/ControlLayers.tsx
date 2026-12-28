import type { PointerEventHandler } from "react";

import { cn } from "../styles/cn";
import { moveSpotlight } from "./background";
import { type BorderEffect, borderAttributes } from "./border";

export type ControlEffect = "aurora" | "none" | "shimmer" | "spotlight";
export type ControlHoverEffect = keyof typeof hoverEffectClass;

// Shift hue at opposite corners while retaining the brand color's lightness.
const auroraLayer =
  "opacity-30 bg-[radial-gradient(90%_130%_at_0%_100%,oklch(from_var(--primary)_l_c_calc(h_-_60)),transparent),radial-gradient(90%_130%_at_100%_0%,oklch(from_var(--primary)_l_c_calc(h_+_75)),transparent)]";

/*
 * Motion presets from the Figma "Motion & interaction" board. Lift and Glow follow the motion
 * scale; Sweep runs one light pass on hover and is hidden when motion is reduced. Glow is drawn
 * by theme effects/interactions.css from the button-hover-glow class.
 */
export const hoverEffectClass = {
  glow: "button-hover-glow",
  lift: "motion-lift",
  none: "",
  sweep:
    "after:pointer-events-none after:absolute after:inset-0 after:-translate-x-full after:bg-[linear-gradient(100deg,transparent_30%,color-mix(in_srgb,var(--primary-foreground)_30%,transparent)_50%,transparent_70%)] after:transition-transform after:duration-[calc(var(--transition-smooth)*var(--motion-scale,1))] after:ease-(--easing-standard) after:opacity-(--motion-scale) after:content-[''] hover:after:translate-x-full focus-visible:after:translate-x-full motion-reduce:after:hidden",
} as const;

export function pointerHandler<T extends HTMLElement>(
  effect: ControlEffect,
  onPointerMove?: PointerEventHandler<T>,
): PointerEventHandler<T> | undefined {
  if (effect !== "spotlight") return onPointerMove;
  return (event) => {
    onPointerMove?.(event);
    moveSpotlight(event);
  };
}

export function controlAttributes(
  effect: ControlEffect,
  hover: ControlHoverEffect,
  border: BorderEffect,
  link = false,
) {
  return {
    ...borderAttributes(border),
    "data-effect": link && effect === "none" ? undefined : effect,
    "data-hover-effect": link && hover === "none" ? undefined : hover,
  };
}

export function controlEffectClass(
  effect: ControlEffect = "none",
  hoverEffect: ControlHoverEffect = "none",
) {
  return cn(
    hoverEffectClass[hoverEffect],
    effect === "shimmer" && hoverEffect !== "sweep" && "motion-shimmer",
    effect === "spotlight" && "group/studio",
  );
}

export function ControlEffectLayers({
  auroraClassName = auroraLayer,
  effect,
  hoverEffect,
}: {
  auroraClassName?: string;
  effect?: ControlEffect;
  hoverEffect?: ControlHoverEffect;
}) {
  return (
    <>
      {/* Sweep owns ::after, so a simultaneous shimmer needs its own layer. */}
      {effect === "shimmer" && hoverEffect === "sweep" && (
        <span aria-hidden className="motion-shimmer pointer-events-none absolute! inset-0" />
      )}
      {effect === "aurora" && (
        <span
          aria-hidden="true"
          className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", auroraClassName)}
        />
      )}
      {effect === "spotlight" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 [--studio-spotlight-opacity:8%] dark:[--studio-spotlight-opacity:40%] [background:radial-gradient(circle_3.25rem_at_var(--spot-x,50%)_var(--spot-y,50%),color-mix(in_srgb,var(--accent)_var(--studio-spotlight-opacity),transparent),transparent)] motion-safe:transition-opacity motion-safe:duration-[calc(150ms*var(--motion-scale,1))] group-focus-visible/studio:opacity-(--motion-decor) [@media(hover:hover)]:group-hover/studio:opacity-(--motion-decor) motion-reduce:hidden"
          data-slot="button-spotlight"
        />
      )}
    </>
  );
}
