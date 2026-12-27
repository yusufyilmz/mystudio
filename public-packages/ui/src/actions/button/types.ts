import type { UrlObject } from "node:url";
import type { ComponentProps, ElementType, ReactNode } from "react";

import type { BorderEffect } from "../../effects/border";
import type { ControlEffect, ControlHoverEffect } from "../../effects/ControlLayers";
import type { ButtonVariants } from "./styles";

export type ButtonSize = NonNullable<ButtonVariants["size"]>;
export type ButtonVariant = NonNullable<ButtonVariants["variant"]>;
export type ButtonEffect = ControlEffect;
export type ButtonHoverEffect = ControlHoverEffect;

type IconSize = Extract<ButtonSize, `icon-${string}`>;

/** Square controls need a name, including when a responsive size switches to an icon. */
type ButtonSizing =
  | { size?: Exclude<ButtonSize, IconSize>; "aria-label"?: string }
  | { size: ButtonSize; "aria-label": string }
  | { size: ButtonSize; tooltip: string; "aria-label"?: string };

/** Shared by actions, anchors and router links. */
export type ButtonOptions = ButtonSizing & {
  /** Skip the default layout, colors and motion for a custom control. */
  unstyled?: boolean;
  /** Icon sizes default to ghost. Labeled sizes default to primary. */
  variant?: ButtonVariant;
  /** A tinted gradient, one-shot shimmer or pointer spotlight. */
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
