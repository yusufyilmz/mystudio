"use client";

import type { PointerEvent } from "react";

import { Slot } from "radix-ui";

import {
  BackgroundLayers,
  HoverSpotlight,
  hoverEffectVariants,
  moveSpotlight,
  resolveBackgroundProps,
} from "../../effects/background";
import { backgroundInk, textClass } from "../../effects/background/appearance";
import { LocalForeground } from "../../effects/foreground";
import { GlassFilter } from "../../effects/glass";
import type { ResolvedEffect } from "../../effects/presets";
import { cn } from "../../styles/cn";
import { Typography } from "../../typography/typography";
import { CardSkeleton } from "./CardSkeleton";
import {
  cardAppearanceVariants,
  cardInteractionVariants,
  cardPatternVariants,
  cardVariants,
} from "./styles";
import type { CardProps, CardSlotProps } from "./types";

type CardLayersProps = Pick<ResolvedEffect, "background"> & { spotlight: boolean };

/** Decoration only, painted behind the content and hidden from assistive tech. */
function CardLayers({ background, spotlight }: CardLayersProps) {
  const pattern = background.pattern;
  const cardPattern = pattern === "dots" || pattern === "grid";
  return (
    <>
      <BackgroundLayers
        {...background}
        lightingSlot="card-lighting"
        pattern={cardPattern ? undefined : pattern}
      />
      {spotlight && <HoverSpotlight />}
      {cardPattern ? (
        <span
          aria-hidden
          className={cardPatternVariants({ pattern })}
          data-layer="pattern"
          data-slot="card-pattern"
        />
      ) : null}
    </>
  );
}

function hasDecoration({ background, spotlight }: CardLayersProps) {
  const { effect, lighting, surface, fill, gradient, ...layers } = background;
  return (
    spotlight ||
    effect !== "none" ||
    (lighting !== "none" && lighting !== "edge") ||
    (surface === "none" && fill !== undefined) ||
    (typeof gradient === "object" ? gradient.display !== false : gradient !== undefined) ||
    Object.values(layers).some(Boolean)
  );
}

function resolveCardDecoration(type: CardProps["type"], layers: CardLayersProps) {
  const decorated = hasDecoration(layers);
  const glass = layers.background.surface === "glass";
  const liquid = glass && type === "liquid-glass";
  const decoration =
    liquid || decorated ? (
      <>
        {liquid && <GlassFilter />}
        {decorated && <CardLayers {...layers} />}
      </>
    ) : null;
  const material = liquid ? "liquid-glass" : glass && type === "glass" && "card-glass";
  return { decorated, decoration, material };
}

function cardLayout({
  asChild,
  description,
  layout,
  showDescription,
  title,
  type,
}: CardSlotProps & Pick<CardProps, "type">) {
  // The built-in heading and body form an inset group. Caller compositions stay flush.
  const hasHeading = !asChild && Boolean(title || (showDescription && description));
  return [
    cardVariants({ layout, stroke: type === "ghost" ? "none" : "top", type }),
    hasHeading && layout === "plain" && "px-md py-sm",
    hasHeading && layout === "custom" && "gap-md p-md text-sm leading-5",
  ];
}

function cardFill({ fill, surface }: ResolvedEffect["background"]) {
  if (!fill) return;
  // A transparent fill must clear the colour or gradient set by the card type.
  return [textClass[fill], surface === "none" && "bg-none bg-transparent"];
}

// Keep identifying attributes without forwarding triggers, focus targets or injected HTML.
function loadingProps(props: CardProps, heading: CardProps["loadingHeading"]) {
  return {
    ...Object.fromEntries(
      Object.entries(props).filter(([key]) => key.startsWith("data-") || key.startsWith("aria-")),
    ),
    "aria-busy": heading ? undefined : true,
    "data-loading": true,
    dir: props.dir,
    id: props.id,
    lang: props.lang,
    ref: props.ref,
  };
}

function CardHeading({
  title,
  description,
  showDescription,
}: Pick<CardProps, "title" | "description" | "showDescription">) {
  const visibleDescription = showDescription && description;
  if (!title && !visibleDescription) return null;
  return (
    <header className="flex min-w-0 flex-col gap-xs">
      {title ? (
        <Typography as="h3" className="text-base font-semibold leading-5" variant="inherit">
          {title}
        </Typography>
      ) : null}
      {visibleDescription ? (
        <Typography as="p" className="text-sm leading-5 text-muted-foreground" variant="inherit">
          {visibleDescription}
        </Typography>
      ) : null}
    </header>
  );
}

function CardSlots({
  layout,
  title,
  description,
  showDescription,
  showBody,
  children,
}: CardSlotProps) {
  return (
    <>
      <CardHeading description={description} showDescription={showDescription} title={title} />
      {showBody &&
        (layout === "custom"
          ? children
          : children != null && <div className="text-sm leading-5">{children}</div>)}
    </>
  );
}

/** A card with optional background layers, a header and stack, plain or custom content. */
export function Card({
  allowOverflow = false,
  appearance = "default",
  asChild = false,
  children,
  className,
  description,
  foreground,
  fullWidth = false,
  interaction: requestedInteraction = "static",
  layout = "stack",
  loading = false,
  loadingHeading,
  loadingLabel,
  onPointerMove,
  showBody = true,
  showDescription = true,
  style,
  title,
  type = "default",
  ...options
}: CardProps) {
  const interaction = loading ? "static" : requestedInteraction;
  const { attributes, background, border, hoverEffect, motion, props } = resolveBackgroundProps(
    loading ? { ...options, hoverEffect: "none" } : options,
    type === "glass" || type === "liquid-glass" ? { surface: "glass" } : undefined,
  );
  const spotlight = hoverEffect === "spotlight";
  const { decorated, decoration, material } = resolveCardDecoration(type, {
    background,
    spotlight,
  });
  const foregroundLayer = foreground ? <LocalForeground {...foreground} /> : null;
  const clipped = decorated || border === "shine";
  const shell = {
    ...attributes,
    "data-hover": interaction === "lift" ? "lift" : undefined,
    "data-interaction": interaction,
    ...(loading ? loadingProps(props, loadingHeading) : props),
    className: cn(
      cardLayout({ asChild, description, layout, showDescription, title, type }),
      material,
      cardInteractionVariants({ interaction }),
      cardAppearanceVariants({ appearance }),
      hoverEffectVariants({ hoverEffect }),
      motion.className,
      cardFill(background),
      decorated && ["isolate", backgroundInk],
      clipped && !allowOverflow && "overflow-hidden",
      fullWidth && "w-full",
      className,
    ),
    onPointerMove: loading
      ? undefined
      : (event: PointerEvent<HTMLElement>) => {
          onPointerMove?.(event);
          if (spotlight) moveSpotlight(event);
        },
    style: motion.style ? { ...motion.style, ...style } : style,
  };
  const slotted = asChild && !loading;
  const Content = loading ? CardSkeleton : CardSlots;
  if (slotted && !decoration && !foregroundLayer) {
    return (
      <Slot.Root data-slot="card" data-type={type} {...shell}>
        {children}
      </Slot.Root>
    );
  }
  if (slotted) {
    return (
      <Slot.Root data-slot="card" data-type={type} {...shell}>
        {decoration}
        <Slot.Slottable>{children}</Slot.Slottable>
        {foregroundLayer}
      </Slot.Root>
    );
  }
  return (
    <article
      data-appearance={appearance}
      data-layout={layout}
      data-slot="card"
      data-type={type}
      {...shell}
    >
      {decoration}
      <Content
        asChild={asChild}
        description={description}
        layout={layout}
        loadingHeading={loadingHeading}
        loadingLabel={loadingLabel}
        showBody={showBody}
        showDescription={showDescription}
        title={title}
      >
        {children}
      </Content>
      {!loading && foregroundLayer}
    </article>
  );
}
