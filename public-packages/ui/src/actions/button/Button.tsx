"use client";

import {
  ControlEffectLayers,
  controlAttributes,
  controlEffectClass,
  pointerHandler,
} from "../../effects/ControlLayers";
import { GlassFilter } from "../../effects/glass";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../overlays/tooltip";
import { cn } from "../../styles/cn";
import { ButtonElement } from "./ButtonElement";
import { buttonAuroraLayer, buttonVariants } from "./styles";
import type { ButtonProps } from "./types";

export type { ButtonProps } from "./types";

function resolveButton({
  borderEffect = "none",
  className,
  effect = "none",
  hoverEffect = "none",
  size = "md",
  tooltip,
  "aria-label": ariaLabel,
  unstyled = false,
  variant = size.startsWith("icon-") ? "ghost" : "primary",
  ...target
}: ButtonProps) {
  const link = target.href !== undefined;
  const loading = !link && Boolean(target.loading);
  const active = !unstyled && (link || (!target.disabled && !loading));
  const decoration = active ? effect : "none";
  const hover = active ? hoverEffect : "none";
  const primaryAurora = !unstyled && effect === "aurora" && variant === "primary";
  const attributes = {
    ...controlAttributes(decoration, hover, active ? borderEffect : "none", link),
    "aria-label": ariaLabel ?? (size.startsWith("icon-") ? tooltip : undefined),
    className: cn(
      !unstyled && buttonVariants({ size, variant }),
      primaryAurora && "border-primary bg-none [--button-aurora-tint:10%]",
      primaryAurora && (size === "landing" ? "hover:bg-primary" : "hover:bg-primary/90"),
      loading && "relative",
      active && "motion-press",
      controlEffectClass(decoration, hover),
      className,
    ),
    "data-size": size,
    "data-slot": "button",
    "data-variant": unstyled ? undefined : variant,
  };
  return { attributes, decoration, hover, target };
}

/** A native action or navigation link with shared variants, sizes and effects. */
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
  const { attributes, decoration, hover, target } = resolveButton(props);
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
      {attributes["data-variant"] === "glass" && <GlassFilter />}
      <ControlEffectLayers
        auroraClassName={buttonAuroraLayer}
        effect={decoration}
        hoverEffect={hover}
      />
      {decoration === "none" ? (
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
