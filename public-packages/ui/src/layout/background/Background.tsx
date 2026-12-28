"use client";

import { useContext } from "react";

import {
  BackgroundLayers,
  HoverSpotlight,
  hoverEffectVariants,
  moveSpotlight,
  resolveBackgroundProps,
} from "../../effects/background";
import { textClass } from "../../effects/background/appearance";
import { LocalForeground } from "../../effects/foreground";
import { ScrollMotion } from "../../effects/scroll/ScrollMotion";
import { ScrollTracker } from "../../effects/scroll/ScrollTracker";
import { resolveScrollVariant } from "../../effects/scroll/scroll-variant";
import { WithScrollControls } from "../../navigation/scroll-controls/WithScrollControls";
import { cn } from "../../styles/cn";
import { BackgroundContext } from "../../theme/providers/background-context";
import { backgroundRoot } from "./styles";
import type { BackgroundProps } from "./types";

/**
 * Decorative page or section background. Omitted layers inherit the nearest provider's
 * settings. A local composition supplies its own artwork, finish, lighting and border.
 */
export function Background({
  children,
  className,
  foreground,
  onPointerMove,
  radius = "lg",
  shadow,
  style,
  scrollVariant,
  ...options
}: BackgroundProps) {
  const { celebration, pointerCircle, ...scrollControls } = foreground ?? {};
  const defaults = useContext(BackgroundContext);
  const { attributes, background, hoverEffect, motion, props } = resolveBackgroundProps(options, {
    fill: "default",
    ...defaults,
  });
  const elevation = shadow ?? (attributes["data-border-effect"] === "luminous" ? null : "none");
  const { parallax, reveal, staggered } = resolveScrollVariant(scrollVariant);
  const surfaceReveal = staggered ? undefined : reveal;

  const surfaceElement = (
    <div
      className={cn(
        backgroundRoot({ radius, shadow: elevation }),
        hoverEffectVariants({ hoverEffect }),
        motion.className,
        textClass[background.fill ?? "default"],
        className,
      )}
      data-reveal={surfaceReveal}
      data-slot="background"
      onPointerMove={
        hoverEffect === "spotlight"
          ? (event) => {
              onPointerMove?.(event);
              moveSpotlight(event);
            }
          : onPointerMove
      }
      style={motion.style ? { ...motion.style, ...style } : style}
      {...attributes}
      {...props}
    >
      <BackgroundLayers {...background} parallax={parallax} />
      {hoverEffect === "spotlight" && <HoverSpotlight />}
      {staggered ? (
        <ScrollMotion
          className="contents"
          variant={reveal === "sweep" ? ["staggered", "sweep"] : "staggered"}
        >
          {children}
        </ScrollMotion>
      ) : (
        children
      )}
      {foreground && <LocalForeground celebration={celebration} pointerCircle={pointerCircle} />}
      {parallax || surfaceReveal ? (
        <ScrollTracker parallax={parallax} reveal={Boolean(surfaceReveal)} />
      ) : null}
    </div>
  );

  return <WithScrollControls {...scrollControls}>{surfaceElement}</WithScrollControls>;
}
