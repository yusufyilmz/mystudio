"use client";

import type { PointerEventHandler } from "react";

import { moveSpotlight } from "../../effects/background";
import { type BorderEffect, borderAttributes } from "../../effects/border";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../overlays/tooltip";
import { cn } from "../../styles/cn";
import { ButtonElement } from "./ButtonElement";
import { buttonVariants, hoverEffectClass } from "./styles";
import type { ButtonAppearance, ButtonEffect, ButtonProps } from "./types";

export type { ButtonProps } from "./types";

function pointerHandler<T extends HTMLElement>(
  effect: ButtonEffect,
  onPointerMove?: PointerEventHandler<T>,
): PointerEventHandler<T> | undefined {
  if (effect !== "spotlight") return onPointerMove;
  return (event) => {
    onPointerMove?.(event);
    moveSpotlight(event);
  };
}

function buttonBorderAttributes(border: BorderEffect) {
  return {
    ...borderAttributes(border),
    "data-effect-beam-width": border === "beam" ? "1px" : undefined,
    "data-effect-border-width":
      border === "gradient" || border === "reflective" ? "1px" : undefined,
  };
}

function iconLabel(size: ButtonProps["size"], tooltip?: string) {
  return size?.startsWith("icon-") ? tooltip : undefined;
}

function resolveButton({
  appearance = "classic",
  borderEffect = "none",
  className,
  effect = "none",
  hoverEffect = "none",
  size = "md",
  tooltip,
  "aria-label": ariaLabel,
  variant = "primary",
  ...target
}: ButtonProps) {
  const link = target.href !== undefined;
  const loading = !link && Boolean(target.loading);
  const styled = variant !== "unstyled";
  const active = styled && (link || (!target.disabled && !loading));
  const finish = active ? appearance : "classic";
  const decoration = active ? effect : "none";
  const hover = active ? hoverEffect : "none";
  const attributes = {
    ...buttonBorderAttributes(active ? borderEffect : "none"),
    "aria-label": ariaLabel ?? iconLabel(size, tooltip),
    className: cn(
      styled && buttonVariants({ appearance: finish, size, variant }),
      loading && "relative",
      active && "motion-press",
      hoverEffectClass[hover],
      decoration === "shimmer" && hover !== "sweep" && "motion-shimmer",
      decoration === "spotlight" && "group/studio",
      className,
    ),
    "data-appearance": link && finish === "classic" ? undefined : finish,
    "data-effect": link && decoration === "none" ? undefined : decoration,
    "data-hover-effect": link && hover === "none" ? undefined : hover,
    "data-size": size,
    "data-slot": "button",
    "data-variant": variant,
  };
  return { attributes, decoration, finish, hover, target };
}

/** A native action or navigation link with shared sizing, appearance and effects. */
export function Button(props: ButtonProps) {
  const { tooltip } = props;
  const control = renderControl(props);
  if (!tooltip) return control;
  return (
    <Tooltip disabled={props.href === undefined && (props.disabled || props.loading)}>
      <TooltipTrigger asChild>{control}</TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

function renderControl(props: ButtonProps) {
  const { attributes, decoration, finish, hover, target } = resolveButton(props);
  const { startIcon, endIcon, children, ...element } = target;
  const label = (
    <>
      {startIcon}
      {children}
      {endIcon}
    </>
  );
  const content = (
    <>
      <ButtonLayers appearance={finish} effect={decoration} />
      {/* Sweep owns ::after, so a simultaneous shimmer needs its own layer. */}
      {decoration === "shimmer" && hover === "sweep" && (
        <span aria-hidden className="motion-shimmer pointer-events-none absolute! inset-0" />
      )}
      {finish === "classic" && decoration === "none" ? (
        label
      ) : (
        <span className="relative z-10 inline-flex items-center gap-[inherit]">{label}</span>
      )}
    </>
  );

  if (element.href !== undefined) {
    const { linkAs: Link = "a", onPointerMove, ...linkProps } = element;
    return (
      <Link
        {...attributes}
        {...linkProps}
        onPointerMove={pointerHandler(decoration, onPointerMove)}
      >
        {content}
      </Link>
    );
  }
  return (
    <ButtonElement
      {...attributes}
      {...element}
      onPointerMove={pointerHandler(decoration, element.onPointerMove)}
    >
      {content}
    </ButtonElement>
  );
}

function ButtonLayers({
  appearance,
  effect,
}: {
  appearance: ButtonAppearance;
  effect: ButtonEffect;
}) {
  return (
    <>
      {appearance !== "classic" && (
        <span aria-hidden="true" className={buttonVariants.appearanceLayer({ appearance })} />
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
