import { createRequire } from "node:module";
import { resolve } from "node:path";

import { type ComponentRecipe, type EffectSelector, normalize } from "../core/component-mapping.ts";

// These build inputs are data-only Code Connect helpers. UI and Figma virtual
// modules are never loaded here. Published Devtools reads the serialized catalog.
export function componentRecipes(ui: string): Record<string, ComponentRecipe> {
  const load = createRequire(import.meta.url);
  const { cardNestedEffects, cardSurfaceDefaults } = load(
    resolve(ui, "src/cards/card/CardMapping.figma.helpers.ts"),
  ) as {
    cardNestedEffects: Record<string, EffectSelector>;
    cardSurfaceDefaults: Record<string, string>;
  };
  const { buttonDecoration, buttonNestedEffects } = load(
    resolve(ui, "src/actions/button/ButtonMapping.figma.helpers.ts"),
  ) as {
    buttonDecoration: NonNullable<ComponentRecipe["decoration"]>;
    buttonNestedEffects: Record<string, EffectSelector>;
  };
  // Identity values already come from the public-prop catalog. Keep only the
  // translations that normalization cannot handle, except for decorations
  // whose enum is a Figma control rather than a React prop.
  const compact = (effects: Record<string, EffectSelector>) =>
    Object.fromEntries(
      Object.entries(effects).map(([prop, selector]) => [
        prop,
        {
          ...selector,
          values: Object.fromEntries(
            Object.entries(selector.values).filter(
              ([from, to]) => normalize(from) !== normalize(to),
            ),
          ),
        },
      ]),
    );
  return {
    Button: { decoration: buttonDecoration, effects: compact(buttonNestedEffects) },
    Card: { effects: compact(cardNestedEffects), surfaceByType: cardSurfaceDefaults },
  };
}
