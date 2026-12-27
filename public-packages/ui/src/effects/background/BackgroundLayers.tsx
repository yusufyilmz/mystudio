import "./background.css";

import type { CSSProperties } from "react";

import { cn } from "../../styles/cn";
import type {
  BackgroundColorToken,
  BackgroundCustomGradient,
  BackgroundMaskOptions,
  BorderAccent,
} from "../../theme/variables/background";
import { CursorSpotlight } from "../pointer/CursorSpotlight";
import type { ResolvedEffect } from "../presets";
import { animationArtwork, animationClass } from "./animation";
import { fillClass, gradientClass, patternClass } from "./appearance";
import { EffectLayer, ImageLayer } from "./EffectLayers";
import { LightingLayer } from "./LightingLayer";
import {
  blurClass,
  dotsLayer,
  dotsStyle,
  gridLayer,
  gridStyle,
  layerBase,
  linesLayer,
  linesStyle,
  maskGrid,
  maskWindow,
  overlayClass,
} from "./layers";

type BackgroundLayersProps = ResolvedEffect["background"] & {
  parallax?: boolean;
  lightingSlot?: string;
};

const colorVar = (token: BackgroundColorToken | undefined, fallback: BackgroundColorToken) =>
  `var(--${token ?? fallback})`;

function clampPercent(value: number | undefined, fallback: number) {
  const number = value ?? fallback;
  return Math.min(100, Math.max(0, number));
}

/** Builds the gradient image from theme variables only. */
export function customGradientImage(gradient: BackgroundCustomGradient) {
  const from = colorVar(gradient.from, "primary");
  const wash = `color-mix(in oklab, ${from} 36%, transparent)`;
  const radial = gradient.type === "radial";
  const x = clampPercent(gradient.x, radial ? 25 : 50);
  const y = clampPercent(gradient.y, radial ? 0 : 20);

  if (gradient.type === "linear") {
    const colors = gradient.to ? `${from}, var(--${gradient.to})` : `${wash}, transparent`;
    return `linear-gradient(${gradient.angle ?? 135}deg, ${colors})`;
  }
  if (radial) return `radial-gradient(ellipse 70% 100% at ${x}% ${y}%, ${wash}, transparent)`;

  const center = gradient.type === "spotlight-preview" ? "50% 20%" : `${x}% ${y}%`;
  const base = `radial-gradient(ellipse 75% 95% at ${center}, ${wash}, transparent)`;
  if (gradient.type === "layered-radial" && gradient.to) {
    return `${base}, radial-gradient(circle at ${100 - x}% 100%, color-mix(in oklab, var(--${gradient.to}) 35%, transparent), transparent 55%)`;
  }
  return base;
}

function CustomGradientLayer({ customGradient }: { customGradient: BackgroundCustomGradient }) {
  if (customGradient.display === false) return null;
  const spotlight = customGradient.type === "spotlight-preview";
  const { width, height, opacity, x, y } = customGradient;
  const sized = width != null || height != null;
  const customStyle: CSSProperties = {
    backgroundImage: customGradientImage(customGradient),
    backgroundPosition: sized ? `${clampPercent(x, 50)}% ${clampPercent(y, 50)}%` : undefined,
    backgroundRepeat: sized ? "no-repeat" : undefined,
    backgroundSize: sized
      ? `${clampPercent(width, 100)}% ${clampPercent(height, 100)}%`
      : undefined,
    maskImage: spotlight
      ? `radial-gradient(ellipse 80% 80% at ${clampPercent(customGradient.x, 50)}% ${clampPercent(customGradient.y, 30)}%, black, transparent)`
      : undefined,
    opacity: opacity == null ? undefined : Math.max(0, Math.min(1, opacity)),
  };
  return (
    <div aria-hidden="true" className={layerBase} data-layer="custom-gradient" style={customStyle}>
      {spotlight && (
        <>
          <div className={cn(layerBase, gridLayer)} style={gridStyle("wide")} />
          <div className={cn(layerBase, linesLayer)} style={linesStyle("wide")} />
          <div className={cn(layerBase, dotsLayer)} style={dotsStyle("wide")} />
        </>
      )}
    </div>
  );
}

/** Artwork moves together while the base fill, blur and overlay stay fixed. */
function DecorativeLayers({
  animation,
  effect,
  gradient,
  dots,
  grid,
  image,
  lighting,
  lightingSlot,
  lines,
  pattern,
}: BackgroundLayersProps) {
  return (
    <>
      {effect !== "none" ? <EffectLayer effect={effect} /> : null}
      <LightingLayer data-layer="lighting" data-slot={lightingSlot} lighting={lighting} />
      {image ? <ImageLayer image={image} /> : null}
      {pattern ? (
        <div
          aria-hidden="true"
          className={cn(layerBase, patternClass[pattern])}
          data-layer="pattern"
        />
      ) : null}
      {typeof gradient === "object" ? <CustomGradientLayer customGradient={gradient} /> : null}
      {grid ? (
        <div
          aria-hidden="true"
          className={cn(layerBase, gridLayer)}
          data-layer="grid"
          style={gridStyle(grid)}
        />
      ) : null}
      {lines ? (
        <div
          aria-hidden="true"
          className={cn(layerBase, linesLayer)}
          data-layer="lines"
          style={linesStyle(lines)}
        />
      ) : null}
      {dots ? (
        <div
          aria-hidden="true"
          className={cn(layerBase, dotsLayer)}
          data-layer="dots"
          style={dotsStyle(dots)}
        />
      ) : null}
      {animation ? (
        <div
          aria-hidden="true"
          className={cn(layerBase, animationArtwork, animationClass[animation])}
          data-layer="animation"
        />
      ) : null}
    </>
  );
}

export function BorderAccentLayer({ accent }: { accent: BorderAccent }) {
  if (accent === "none") return null;
  const {
    position,
    size = 4,
    gradient,
  } = typeof accent === "string" ? { position: accent } : accent;
  const vertical = position === "left" || position === "right";
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute -z-10", vertical ? "inset-y-0" : "inset-x-0")}
      data-border-accent={position}
      data-layer="border-accent"
      style={{
        [position]: 0,
        [vertical ? "width" : "height"]: size,
        background:
          gradient ?? `linear-gradient(${vertical ? 180 : 90}deg, var(--primary), var(--accent))`,
      }}
    />
  );
}

/** Paint behind the host's content without adding a surface or inheriting page defaults. */
export function BackgroundLayers({
  blur,
  borderAccent,
  fill,
  mask,
  overlay,
  parallax,
  ...artwork
}: BackgroundLayersProps) {
  const { gradient, surface } = artwork;
  const maskOptions: BackgroundMaskOptions | undefined =
    mask === "cursor-spotlight" ? { cursor: true } : mask === "fixed-spotlight" ? {} : mask;
  const maskX = `${clampPercent(maskOptions?.x, 50)}%`;
  const maskY = `${clampPercent(maskOptions?.y, 50)}%`;
  const maskRadius = `${clampPercent(maskOptions?.radius, 35)}%`;
  const layers = <DecorativeLayers {...artwork} />;
  return (
    <>
      {blur ? (
        <div aria-hidden="true" className={cn(layerBase, blurClass[blur])} data-layer="blur" />
      ) : null}
      {fill && surface === "none" ? (
        <div aria-hidden="true" className={cn(layerBase, fillClass[fill])} data-layer="fill" />
      ) : null}
      {typeof gradient === "string" ? (
        <div
          aria-hidden="true"
          className={cn(layerBase, gradientClass[gradient])}
          data-layer="gradient"
        />
      ) : null}
      {parallax ? (
        <div aria-hidden="true" className={layerBase} data-parallax="">
          {layers}
        </div>
      ) : (
        layers
      )}
      {maskOptions?.cursor ? (
        <CursorSpotlight radius={maskRadius} x={maskX} y={maskY} />
      ) : maskOptions ? (
        <div
          aria-hidden="true"
          className={cn(layerBase, maskGrid, maskWindow)}
          data-layer="mask"
          data-mask="fixed-spotlight"
          style={
            {
              "--background-mask-radius": maskRadius,
              "--background-mask-x": maskX,
              "--background-mask-y": maskY,
            } as CSSProperties
          }
        />
      ) : null}
      {overlay ? (
        <div
          aria-hidden="true"
          className={cn(layerBase, overlayClass[overlay])}
          data-layer="overlay"
        />
      ) : null}
      {borderAccent && <BorderAccentLayer accent={borderAccent} />}
    </>
  );
}
