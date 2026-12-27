import type { BackgroundOptions, ThemeBackground } from "../../theme/variables";
import { effectAttributes, resolveEffect } from "../presets";
import { resolveMotion } from "./animation";

/** Resolve layers and keep their options out of the host's DOM props. */
export function resolveBackgroundProps<Props extends BackgroundOptions>(
  options: Props,
  defaults: ThemeBackground = {},
) {
  const preset = options.composition === undefined ? defaults : {};
  const {
    animation = defaults.animation,
    blur = defaults.blur,
    borderAccent,
    borderEffect = preset.border,
    composition = preset.preset,
    dots = defaults.dots,
    effect = preset.effect,
    fill = defaults.fill,
    gradient = defaults.gradient,
    grid = defaults.grid,
    hoverEffect = "none",
    image = defaults.image,
    lighting = preset.lighting,
    lines = defaults.lines,
    mask = defaults.mask,
    motion,
    overlay = defaults.overlay,
    pattern = defaults.pattern,
    surface = preset.surface,
    ...props
  } = options;
  const resolved = resolveEffect({
    background: {
      animation,
      blur,
      borderAccent,
      dots,
      effect,
      fill,
      gradient,
      grid,
      image,
      lighting,
      lines,
      mask,
      overlay,
      pattern,
      surface,
    },
    border: borderEffect,
    effect: composition,
  });
  const { background } = resolved;
  const movement = resolveMotion(motion);
  return {
    ...resolved,
    attributes: {
      ...effectAttributes(resolved),
      "data-background-animation": background.animation,
      "data-effect": background.effect === "none" ? undefined : background.effect,
      "data-fill": background.fill,
      "data-hover-effect": hoverEffect,
      "data-image": background.image,
      "data-motion": movement.type,
      "data-overlay": background.overlay,
      "data-pattern": background.pattern,
    },
    hoverEffect,
    motion: movement,
    props,
  };
}
