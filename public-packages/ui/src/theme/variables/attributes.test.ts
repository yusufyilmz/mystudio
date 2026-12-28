import { describe, expect, it } from "vitest";

import { appearanceAttributes } from "./attributes";
import { backgroundOptions, themeBackground } from "./background-settings";
import { effectOptions } from "./effects";
import { type AppearanceKey, isAppearanceKey, themePreferenceOptions } from "./options";
import { cleanThemePreferences } from "./preferences";

const keys = Object.keys(themePreferenceOptions).filter(isAppearanceKey);
const cases = keys.flatMap((key) => themePreferenceOptions[key].map((value) => ({ key, value })));
const dedicatedWriters = new Set<AppearanceKey>(["mode", "theme", "brand"]);
const emptyOutput = { attributes: {}, style: {} };

function expectedStyle(key: AppearanceKey, value: string) {
  if (key === "companion") {
    const color = value === "white" ? "white" : `${value}-600`;
    return { "--companion-accent": `var(--clr-${color})` };
  }
  if (key === "scale" && /^\d+$/.test(value)) {
    return { "--scale-factor": String(Number(value) / 100) };
  }
  // Permissions and multipliers must stay in the cascade under the browser's media rules.
  if (
    Object.hasOwn(effectOptions, key) &&
    !key.startsWith("effect-allow-") &&
    !key.endsWith("-multiplier")
  ) {
    return { [`--${key}`]: value };
  }
  return {};
}

describe("appearanceAttributes", () => {
  it.each(cases)(
    "preserves $key=$value through validation and maps it to its writer",
    ({ key, value }) => {
      const saved = { [key]: value };
      const validated = cleanThemePreferences(saved);
      expect(validated).toEqual(saved);

      const attribute = key === "container" ? "data-container-size" : `data-${key}`;
      expect(appearanceAttributes(validated)).toEqual({
        attributes: dedicatedWriters.has(key) ? {} : { [attribute]: value },
        style: expectedStyle(key, value),
      });

      // Background defaults also travel through context. Their preference attributes alone do not
      // paint a layer on the provider's element.
      expect(themeBackground(validated)).toEqual(
        Object.hasOwn(backgroundOptions, key) ? { [key.replace(/^bg-/, "")]: value } : {},
      );
    },
  );

  it.each(keys)("removes or rejects a missing or invalid %s before writing", (key) => {
    for (const value of [undefined, null, "", "__invalid__", false, 0]) {
      const validated = cleanThemePreferences({ [key]: value });
      expect(validated).toEqual({});
      expect(appearanceAttributes(validated)).toEqual(emptyOutput);
      expect(themeBackground(validated)).toEqual({});
    }
  });

  it("leaves attributes and variables absent when settings are omitted", () => {
    expect(appearanceAttributes(cleanThemePreferences(undefined))).toEqual(emptyOutput);
    expect(appearanceAttributes(cleanThemePreferences({ unknown: "none" }))).toEqual(emptyOutput);
  });

  it("maps settings to selectors and style variables", () => {
    const { attributes, style } = appearanceAttributes({
      companion: "orange",
      container: "large",
      "effect-allow-motion": "0",
      "effect-glow-blur": "20px",
      scale: "110",
      theme: "ink",
    });

    expect(attributes).toEqual({
      "data-companion": "orange",
      "data-container-size": "large",
      "data-effect-allow-motion": "0",
      "data-effect-glow-blur": "20px",
      "data-scale": "110",
    });
    expect(style).toEqual({
      "--companion-accent": "var(--clr-orange-600)",
      "--effect-glow-blur": "20px",
      "--scale-factor": "1.1",
    });
  });
});
