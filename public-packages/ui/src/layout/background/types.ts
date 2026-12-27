import type { ComponentProps } from "react";

import type { BackgroundOptions } from "../../effects/background";
import type { ForegroundOptions } from "../../effects/foreground";
import type { ScrollVariant } from "../../effects/scroll/scroll-variant";

export type {
  BackgroundAnimation,
  BackgroundBlur,
  BackgroundColorToken,
  BackgroundCustomGradient,
  BackgroundCustomGradientType,
  BackgroundDots,
  BackgroundDotsOptions,
  BackgroundEffect,
  BackgroundFill,
  BackgroundGradient,
  BackgroundGrid,
  BackgroundGridOptions,
  BackgroundImage,
  BackgroundLines,
  BackgroundLinesOptions,
  BackgroundMask,
  BackgroundMaskOptions,
  BackgroundMotion,
  BackgroundOptions,
  BackgroundOverlay,
  BackgroundPattern,
  BorderAccent,
  LayerTuning,
} from "../../effects/background";
export type { ForegroundOptions } from "../../effects/foreground";

/** Components can omit any option to inherit it from the selected preset. */
export type BackgroundProps = ComponentProps<"div"> &
  BackgroundOptions & {
    /** Local pointer and confetti effects plus controls for the nearest scroll container. */
    foreground?: ForegroundOptions;
    radius?: "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "full";
    shadow?: "none" | "xs" | "sm" | "md" | "lg";
    /** Reveal the surface, stagger its children or move only the artwork with parallax. */
    scrollVariant?: ScrollVariant;
  };
