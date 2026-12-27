import type { PageForgeSectionNode } from "@internal/types/page";
import type { BorderAccent } from "@mystudio/ui/card";
import { effects } from "@mystudio/ui/theme/appearance";

type Card = NonNullable<Extract<PageForgeSectionNode, { kind: "card" }>["card"]>;

/** Read the original switches in both the editor and renderer. Featured offers use a separate sweep. */
export function cardEffects({ backdrop, spotlight, shimmer, ...card }: Card, featured = false) {
  if (backdrop === "accent") card.gradient ??= "accent-glow";
  if (spotlight && spotlight !== "none") card.hoverEffect ??= "spotlight";
  const preset =
    card.composition && card.composition !== "none" ? effects[card.composition] : undefined;
  if (shimmer && !featured && (!preset || preset.border === "none"))
    card.borderEffect ??= "shimmer";
  return card;
}

/** Saved cards store an edge and validated colour tokens separately. */
export function cardSurface(value: Card, featured = false) {
  const { accent, accentSize, accentGradient, motion, motionDelay, pattern, theme, ...surface } =
    cardEffects(value, featured);
  const borderAccent: BorderAccent | undefined =
    accent && accent !== "off"
      ? {
          gradient: accentGradient
            ? `linear-gradient(90deg, var(--${accentGradient.from ?? "primary"}), var(--${accentGradient.to ?? "accent"}))`
            : undefined,
          position: accent,
          size: accentSize,
        }
      : undefined;
  return {
    surface: {
      ...surface,
      borderAccent,
      motion: motion && motionDelay ? { delay: motionDelay, type: motion } : motion,
      pattern: pattern === "off" ? undefined : pattern,
    },
    theme,
  };
}
