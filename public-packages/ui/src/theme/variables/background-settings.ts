import {
  backgroundAnimations,
  backgroundBlurs,
  backgroundDots,
  backgroundEffects,
  backgroundFills,
  backgroundGradients,
  backgroundGrids,
  backgroundImages,
  backgroundLightings,
  backgroundLines,
  backgroundMasks,
  backgroundOverlays,
  backgroundPatterns,
  backgroundSurfaces,
} from "./background";
import { borderEffects, effectNames } from "./effect-presets";

// Use bg- where the short name already controls theme styles or paints a layer on the host.
export const backgroundOptions = {
  "bg-animation": backgroundAnimations,
  "bg-blur": backgroundBlurs,
  "bg-border": borderEffects,
  "bg-gradient": backgroundGradients,
  "bg-lighting": backgroundLightings,
  "bg-surface": backgroundSurfaces,
  dots: backgroundDots,
  effect: ["none", ...backgroundEffects],
  fill: backgroundFills,
  grid: backgroundGrids,
  image: backgroundImages,
  lines: backgroundLines,
  mask: backgroundMasks,
  overlay: backgroundOverlays,
  pattern: backgroundPatterns,
  preset: ["none", ...effectNames],
} as const;

export type BackgroundVariable = keyof typeof backgroundOptions;
type BackgroundPreferences = {
  [K in BackgroundVariable]?: (typeof backgroundOptions)[K][number];
};

/** Named defaults shared by both providers. Custom layer measurements stay on Background. */
export type ThemeBackground = {
  [K in BackgroundVariable as K extends `bg-${infer Name}` ? Name : K]?: BackgroundPreferences[K];
};

const keys = Object.keys(backgroundOptions) as BackgroundVariable[];
const fields = keys.map((key) => ({
  key,
  name: key.replace(/^bg-/, "") as keyof ThemeBackground,
}));

export function backgroundPreferences(background?: ThemeBackground): BackgroundPreferences {
  if (!background) return {};
  return Object.fromEntries(
    fields
      .filter(({ key, name }) => {
        const value = background[name];
        const choices: readonly string[] = backgroundOptions[key];
        return typeof value === "string" && choices.includes(value);
      })
      .map(({ key, name }) => [key, background[name]]),
  );
}

export function themeBackground(values: BackgroundPreferences): ThemeBackground {
  return Object.fromEntries(
    fields
      .filter(({ key }) => values[key] !== undefined)
      .map(({ key, name }) => [name, values[key]]),
  );
}
