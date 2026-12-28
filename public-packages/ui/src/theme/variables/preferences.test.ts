import { describe, expect, it } from "vitest";

import { borderEffects } from "./effect-presets";
import { cleanThemePreferences } from "./preferences";
import { updateAppearance } from "./update";

describe("cleanThemePreferences", () => {
  it("offers only distinct edges and upgrades saved background borders", () => {
    expect(borderEffects).toEqual(["none", "gradient", "beam", "shine", "luminous"]);
    expect(cleanThemePreferences({ "bg-border": "reflective" })).toEqual({
      "bg-border": "gradient",
    });
    expect(cleanThemePreferences({ "bg-border": "shimmer" })).toEqual({ "bg-border": "beam" });
  });

  it("keeps listed effect values and rejects arbitrary CSS and invalid units", () => {
    const saved = {
      "effect-allow-motion": "0",
      "effect-glow-blur": "8px",
      "effect-intensity": "expressive",
      "effect-spring-stiffness": "180",
    };
    expect(
      cleanThemePreferences({
        ...saved,
        "effect-allow-parallax": true,
        "effect-glass-opacity": "20px",
        "effect-glow-color": "url(example)",
        "effect-motion-duration": "8px",
      }),
    ).toEqual(saved);
  });

  it("maps retired shadow presets to the four supported levels", () => {
    expect(cleanThemePreferences({ shadow: "subtle" })).toEqual({ shadow: "soft" });
    expect(cleanThemePreferences({ shadow: "deep" })).toEqual({ shadow: "strong" });
  });

  it("keeps supported shadow levels and drops unknown ones", () => {
    expect(cleanThemePreferences({ shadow: "medium" })).toEqual({ shadow: "medium" });
    expect(cleanThemePreferences({ shadow: "dramatic" })).toEqual({});
  });

  it("applies aliases for every preference key, not only spacing", () => {
    expect(cleanThemePreferences({ radius: "none", spacing: "cozy" })).toEqual({
      radius: "square",
      spacing: "spacious",
    });
  });
});

it("keeps zero motion limits when changing theme without retaining cosmetic settings", () => {
  expect(
    updateAppearance(
      {
        "effect-distance-multiplier": "0",
        "effect-duration-multiplier": "0",
        "effect-glow-blur": "8px",
        "effect-pattern-opacity": "0%",
      },
      "theme",
      "paper",
    ),
  ).toEqual({
    "effect-distance-multiplier": "0",
    "effect-duration-multiplier": "0",
    theme: "paper",
  });
});
