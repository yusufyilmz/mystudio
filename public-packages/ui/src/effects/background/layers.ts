import type { CSSProperties } from "react";

import {
  type BackgroundBlur,
  type BackgroundDots,
  type BackgroundDotsOptions,
  type BackgroundGrid,
  type BackgroundGridOptions,
  type BackgroundLines,
  type BackgroundLinesOptions,
  type BackgroundOverlay,
  dotsPresets,
  gridPresets,
  type LayerTuning,
  linesPresets,
} from "../../theme/variables/background";

/** Every decorative layer: behind the foreground, never catching the pointer or the accessibility tree. */
export const layerBase = "pointer-events-none absolute inset-0 -z-10 rounded-[inherit]";

export const overlayClass = {
  accent: "bg-accent/10",
  gradient: "bg-linear-to-br from-black/10 to-transparent",
  medium: "bg-black/10",
  primary: "bg-primary/10",
  strong: "bg-black/20",
  subtle: "bg-black/5",
} as const satisfies Record<BackgroundOverlay, string>;

export const blurClass = {
  "2xl": "backdrop-blur-2xl",
  "3xl": "backdrop-blur-3xl",
  lg: "backdrop-blur-lg",
  md: "backdrop-blur-md",
  sm: "backdrop-blur-sm",
  xl: "backdrop-blur-xl",
} as const satisfies Record<BackgroundBlur, string>;

/** Mask instances scale the 400 × 200 regular grid with their artwork. */
export const maskGrid = "background-grid background-mask-grid opacity-[0.14]";

/** The layers read their measurements from CSS variables, so presets and options share one class. */
export const dotsLayer = "background-dots";
export const gridLayer = "background-grid";
export const linesLayer = "background-lines";

const px = (value: number) => `${value}px`;

function tuning({ color, opacity }: LayerTuning) {
  return {
    ...(color ? { "--layer-color": `var(--${color})` } : undefined),
    ...(opacity === undefined ? undefined : { opacity: Math.min(1, Math.max(0, opacity)) }),
  };
}

/** Inline style for a dots layer, from a preset name or options. */
export function dotsStyle(value: BackgroundDots | BackgroundDotsOptions): CSSProperties {
  const options: BackgroundDotsOptions = typeof value === "string" ? dotsPresets[value] : value;
  return {
    "--dot-edge": typeof value === "string" ? "0.5px" : "0px",
    "--layer-radius": px(options.radius ?? 1),
    "--layer-size": px(options.size ?? 16),
    ...tuning(options),
  } as CSSProperties;
}

export function gridStyle(value: BackgroundGrid | BackgroundGridOptions): CSSProperties {
  const options: BackgroundGridOptions = typeof value === "string" ? gridPresets[value] : value;
  return {
    "--grid-edge": typeof value === "string" ? "1px" : "0px",
    "--layer-height": px(options.height ?? options.width ?? 24),
    "--layer-thickness": px(options.thickness ?? 1),
    "--layer-width": px(options.width ?? options.height ?? 24),
    ...tuning(options),
  } as CSSProperties;
}

export function linesStyle(value: BackgroundLines | BackgroundLinesOptions): CSSProperties {
  const options: BackgroundLinesOptions = typeof value === "string" ? linesPresets[value] : value;
  return {
    "--layer-angle": `${options.angle ?? 35}deg`,
    "--layer-size": px(options.size ?? 16),
    "--layer-thickness": px(options.thickness ?? 1),
    "--line-edge": typeof value === "string" ? "1px" : "0px",
    // The first vector starts at (−547.234, −90.192) on both 400 × 200 masters.
    // Projected onto the 35° gradient from the bottom left, the fill starts at −76.17px.
    "--line-start": typeof value === "string" ? "-77.17px" : "0px",
    ...tuning(options),
  } as CSSProperties;
}

/** The mask shows its artwork inside a radial window. Alpha comes from the mask colour, not the theme. */
export const maskWindow =
  "[mask-image:radial-gradient(circle_at_var(--background-mask-x)_var(--background-mask-y),var(--foreground)_0,transparent_var(--background-mask-radius))] [-webkit-mask-image:radial-gradient(circle_at_var(--background-mask-x)_var(--background-mask-y),var(--foreground)_0,transparent_var(--background-mask-radius))]";
