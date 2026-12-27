import { describe, expect, it } from "vitest";

import { effectAttributes, effectNames, resolveEffect } from ".";

describe("effect presets", () => {
  it("names the five effects", () => {
    expect(effectNames).toEqual([
      "editorial",
      "studio-glass",
      "premium-beam",
      "ambient-spotlight",
      "iridescent-accent",
    ]);
  });

  it.each([
    ["editorial", "aurora", "ambient", "translucent", "gradient"],
    ["studio-glass", "mesh", "directional", "glass", "gradient"],
    ["premium-beam", "spotlight", "edge", "frosted", "beam"],
    ["ambient-spotlight", "orbs", "accent", "none", "none"],
    ["iridescent-accent", "mesh", "none", "iridescent", "gradient"],
  ] as const)("resolves %s", (preset, effect, lighting, surface, border) => {
    expect(resolveEffect({ effect: preset })).toEqual({
      background: { effect, lighting, surface },
      border,
      borderTone: preset === "iridescent-accent" ? "neutral" : undefined,
    });
  });

  it("keeps the neutral edge on Iridescent Accent until the border is overridden", () => {
    const effect = "iridescent-accent";
    expect(
      effectAttributes(resolveEffect({ background: { surface: "none" }, effect })),
    ).toMatchObject({
      "data-border-effect": "gradient",
      "data-border-tone": "neutral",
    });
    for (const border of ["gradient", "none", "beam"] as const) {
      const attributes = effectAttributes(resolveEffect({ border, effect }));
      expect(attributes["data-border-effect"]).toBe(border === "none" ? undefined : border);
      expect(attributes).not.toHaveProperty("data-border-tone", "neutral");
    }
  });

  it("keeps background overrides flat and preserves the preset finish", () => {
    const background = {
      animation: "pulse",
      blur: "md",
      effect: "none",
      fill: "primary",
      gradient: { angle: 45, type: "linear" },
      image: "rings",
      lighting: "none",
      mask: "cursor-spotlight",
      pattern: "dots",
    } as const;
    expect(resolveEffect({ background, border: "none", effect: "premium-beam" })).toEqual({
      background: { ...background, surface: "frosted" },
      border: "none",
    });
  });

  it.each(["beam", "luminous"] as const)(
    "opts %s into looping and leaves gradient still",
    (border) => {
      expect(effectAttributes(resolveEffect({ border }))).toMatchObject({
        "data-border-effect": border,
        "data-effect-allow-continuous": "1",
      });
      expect(
        effectAttributes(resolveEffect({ border: "gradient" }))["data-effect-allow-continuous"],
      ).toBeUndefined();
    },
  );
});
