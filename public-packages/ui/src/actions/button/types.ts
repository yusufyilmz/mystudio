import type { UrlObject } from "node:url";
import type { ComponentProps, ElementType, ReactNode } from "react";

import type { BorderEffect } from "../../effects/border";
import type { ButtonVariants, hoverEffectClass } from "./styles";

export type ButtonAppearance = NonNullable<ButtonVariants["appearance"]>;
export type ButtonSize = NonNullable<ButtonVariants["size"]>;
export type ButtonVariant = NonNullable<ButtonVariants["variant"]>;
export type ButtonEffect = "none" | "shimmer" | "spotlight";
export type ButtonHoverEffect = keyof typeof hoverEffectClass;

type IconSize = Extract<ButtonSize, `icon-${string}`>;

/** Square controls need a name, including when a responsive size switches to an icon. */
type ButtonSizing =
  | { size?: Exclude<ButtonSize, IconSize>; "aria-label"?: string }
  | { size: ButtonSize; "aria-label": string }
  | { size: ButtonSize; tooltip: string; "aria-label"?: string };

/** Shared by actions, anchors and router links. */
export type ButtonOptions = ButtonSizing & {
  variant?: ButtonVariant;
  appearance?: ButtonAppearance;
  /** A one-shot shimmer or pointer spotlight. */
  effect?: ButtonEffect;
  /** Feedback on hover or keyboard focus. */
  hoverEffect?: ButtonHoverEffect;
  /** A decorative edge independent of the content effect. */
  borderEffect?: BorderEffect;
  /** Short hint shown on hover or keyboard focus. Also names icon controls unless aria-label is provided. */
  tooltip?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
};

type NativeTarget = ComponentProps<"button"> & {
  href?: never;
  /** Show an indeterminate progress bar and block clicks until the action finishes. */
  loading?: boolean;
  loadingLabel?: string;
};

type LinkTarget = Omit<ComponentProps<"a">, "href"> &
  ({ href: string; linkAs?: ElementType } | { href: UrlObject; linkAs: ElementType });

export type ButtonProps = ButtonOptions & (NativeTarget | LinkTarget);
