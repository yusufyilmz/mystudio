import type { BorderEffect } from "../../theme/variables/effect-presets";

export { type BorderEffect, borderEffects } from "../../theme/variables/effect-presets";

export function borderAttributes(border: BorderEffect) {
  return {
    "data-border-effect": border === "none" ? undefined : border,
    "data-effect-allow-continuous": border === "beam" || border === "luminous" ? "1" : undefined,
  };
}
