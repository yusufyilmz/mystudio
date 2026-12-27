import type { BackgroundOptions } from "./background";

export const borderEffects = [
  "none",
  "gradient",
  "beam",
  "reflective",
  "shine",
  "shimmer",
] as const;

export type BorderEffect = (typeof borderEffects)[number];

export const effectNames = [
  "editorial",
  "studio-glass",
  "premium-beam",
  "ambient-spotlight",
  "iridescent-accent",
] as const;

export type Effect = (typeof effectNames)[number] | "none";

export type EffectProps = {
  effect?: Effect;
  background?: Omit<BackgroundOptions, "composition" | "borderEffect">;
  border?: BorderEffect;
};

export const effects = {
  "ambient-spotlight": {
    background: { effect: "orbs", lighting: "accent", surface: "none" },
    border: "none",
  },
  editorial: {
    background: { effect: "aurora", lighting: "ambient", surface: "translucent" },
    border: "gradient",
  },
  "iridescent-accent": {
    background: { effect: "mesh", lighting: "none", surface: "iridescent" },
    border: "reflective",
  },
  "premium-beam": {
    background: { effect: "spotlight", lighting: "edge", surface: "frosted" },
    border: "beam",
  },
  "studio-glass": {
    background: { effect: "mesh", lighting: "directional", surface: "glass" },
    border: "gradient",
  },
} as const satisfies Record<Exclude<Effect, "none">, Omit<EffectProps, "effect">>;
