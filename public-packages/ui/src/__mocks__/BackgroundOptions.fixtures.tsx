import type { ReactNode } from "react";

import {
  type BackgroundOptions,
  backgroundAnimations,
  backgroundBlurs,
  backgroundCustomGradientTypes,
  backgroundDots,
  backgroundEffects,
  backgroundFills,
  backgroundGradients,
  backgroundGrids,
  backgroundImages,
  backgroundLightings,
  backgroundLines,
  backgroundMasks,
  backgroundMotions,
  backgroundOverlays,
  backgroundPatterns,
  backgroundSurfaces,
  borderAccentPositions,
  hoverEffects,
} from "../effects/background";
import { borderEffects } from "../effects/border";
import { effectNames } from "../effects/presets";
import { Background } from "../layout/background";
import { cn } from "../styles/cn";
import { VariantGallery } from "./VariantGallery";

const select = (values: readonly string[]) => ({
  control: "select" as const,
  options: [undefined, ...values],
});

export const customBorderAccent = {
  gradient: "linear-gradient(90deg, var(--accent), var(--primary))",
  position: "bottom",
  size: 8,
} as const;

export const backgroundControls = {
  animation: select(backgroundAnimations),
  blur: select(backgroundBlurs),
  borderAccent: select(["none", ...borderAccentPositions]),
  borderEffect: select(borderEffects),
  composition: select(["none", ...effectNames]),
  dots: select(backgroundDots),
  effect: select(["none", ...backgroundEffects]),
  fill: select(backgroundFills),
  gradient: select(backgroundGradients),
  grid: select(backgroundGrids),
  hoverEffect: select(hoverEffects),
  image: select(backgroundImages),
  lighting: select(backgroundLightings),
  lines: select(backgroundLines),
  mask: select(backgroundMasks),
  motion: select(backgroundMotions),
  overlay: select(backgroundOverlays),
  pattern: select(backgroundPatterns),
  surface: select(backgroundSurfaces),
};

export function choices<const T extends string | number>(
  values: readonly T[],
  render: (value: T) => ReactNode,
) {
  return <VariantGallery variants={values.map((value) => [String(value), render(value)])} />;
}

/** The same labeled samples appear on both components and in their screenshot stories. */
export function backgroundGalleries(draw: (props: BackgroundOptions, label: string) => ReactNode) {
  const sample = (label: string, props: BackgroundOptions) => [label, draw(props, label)] as const;
  return {
    animation: choices(backgroundAnimations, (animation) => draw({ animation }, animation)),
    blur: choices(backgroundBlurs, (blur) => (
      <Background className="p-md" gradient="rainbow" pattern="stripes">
        {draw({ blur, fill: "transparent" }, blur)}
      </Background>
    )),
    borderAccent: (
      <VariantGallery
        variants={[
          sample("None", { borderAccent: "none" }),
          ...borderAccentPositions.map((borderAccent) => sample(borderAccent, { borderAccent })),
          sample("Thin", { borderAccent: { position: "top", size: 2 } }),
          sample("Custom gradient", {
            borderAccent: customBorderAccent,
            borderEffect: "gradient",
          }),
        ]}
      />
    ),
    borderEffect: choices(borderEffects, (borderEffect) => draw({ borderEffect }, borderEffect)),
    composition: (
      <VariantGallery
        variants={[
          ...effectNames.map((composition) => sample(composition, { composition })),
          sample("Custom layers", {
            effect: "aurora",
            fill: "card",
            image: "topo",
            lighting: "ambient",
            overlay: "medium",
            pattern: "dots",
          }),
        ]}
      />
    ),
    dots: (
      <VariantGallery
        variants={[
          ...backgroundDots.map((dots) => sample(dots, { dots })),
          sample("18px spacing", { dots: { radius: 1.5, size: 18 } }),
          sample("Primary", { dots: { color: "primary", opacity: 0.6, size: 14 } }),
        ]}
      />
    ),
    effect: choices(backgroundEffects, (effect) => draw({ effect }, effect)),
    fill: choices(backgroundFills, (fill) => draw({ fill }, fill)),
    gradient: (
      <VariantGallery
        variants={[
          ...backgroundGradients.map((gradient) => sample(gradient, { gradient })),
          ...backgroundCustomGradientTypes.map((type) => sample(type, { gradient: { type } })),
          sample("Sized radial", {
            dots: "fine",
            gradient: {
              from: "accent",
              height: 65,
              opacity: 0.6,
              type: "radial",
              width: 80,
              x: 40,
              y: 25,
            },
          }),
        ]}
      />
    ),
    grid: (
      <VariantGallery
        variants={[
          ...backgroundGrids.map((grid) => sample(grid, { grid })),
          sample("Custom cells", { grid: { height: 28, thickness: 1, width: 48 } }),
        ]}
      />
    ),
    hoverEffect: choices(hoverEffects, (hoverEffect) => draw({ hoverEffect }, hoverEffect)),
    image: choices(backgroundImages, (image) => draw({ image }, image)),
    lighting: choices(backgroundLightings, (lighting) => draw({ lighting }, lighting)),
    lines: (
      <VariantGallery
        variants={[
          ...backgroundLines.map((lines) => sample(lines, { lines })),
          sample("Custom angle", { lines: { angle: 60, size: 18 } }),
        ]}
      />
    ),
    mask: (
      <VariantGallery
        variants={[
          ...backgroundMasks.map((mask) => sample(mask, { gradient: "primary", mask })),
          sample("Layered spotlight", {
            dots: { opacity: 0.65, radius: 1.5, size: 24 },
            grid: { height: 72, opacity: 0.5, width: 72 },
            lines: { angle: 35, opacity: 0.35, size: 18 },
            mask: { cursor: true, radius: 80, x: 50, y: 30 },
          }),
        ]}
      />
    ),
    motion: (
      <VariantGallery
        variants={[
          ...backgroundMotions.map((motion) => sample(motion, { motion })),
          sample("Entrance · 250 ms", { motion: { delay: 250, type: "entrance" } }),
          sample("Entrance · 500 ms + artwork", {
            animation: "float",
            motion: { delay: 500, type: "entrance" },
          }),
        ]}
      />
    ),
    overlay: choices(backgroundOverlays, (overlay) =>
      draw({ gradient: "cosmic", overlay }, overlay),
    ),
    pattern: choices(backgroundPatterns, (pattern) => draw({ pattern }, pattern)),
    surface: choices(backgroundSurfaces, (surface) => (
      <Background className="p-md" effect="aurora">
        {draw({ surface }, surface)}
      </Background>
    )),
  } satisfies Record<keyof BackgroundOptions, ReactNode>;
}

export function AllPropGalleries<T extends Record<string, ReactNode>>({
  component,
  groups,
  variants,
}: {
  component: "Button" | "Card" | "Background";
  groups: T;
  variants?: readonly (keyof T & string)[];
}) {
  const first = ["type", "appearance", "effect", "gradient", "fill"];
  const props = variants ?? [
    ...new Set([...first.filter((prop) => prop in groups), ...Object.keys(groups)]),
  ];
  return (
    <div
      className={cn(
        "grid min-w-0 gap-lg **:data-variant-gallery:w-full **:data-variant-gallery:gap-md",
        component === "Button" &&
          "grid-flow-row-dense xl:grid-cols-2 **:data-variant-gallery:grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))]",
        component === "Background" &&
          "[--background-preview-height:9rem] **:data-variant-gallery:grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] [&_[data-story-variant]:has([data-preview-title])>div:first-child]:hidden",
      )}
    >
      <header className="col-span-full flex items-baseline justify-between border-b pb-md">
        <h1 className="text-2xl font-semibold">{component}</h1>
        <span className="text-sm text-muted-foreground">
          {props.length} {variants ? "groups" : "props"}
        </span>
      </header>
      {props.map((prop) => (
        <section
          aria-label={prop}
          className="grid min-w-0 content-start gap-sm xl:has-[[data-story-variant]:nth-child(3)]:col-span-full"
          key={prop}
        >
          <h2 className="text-lg font-semibold">{prop}</h2>
          {groups[prop]}
        </section>
      ))}
    </div>
  );
}
