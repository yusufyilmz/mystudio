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
    ["iridescent-accent", "mesh", "none", "iridescent", "reflective"],
  ] as const)("resolves %s", (preset, effect, lighting, surface, border) => {
    expect(resolveEffect({ effect: preset })).toEqual({
      background: { effect, lighting, surface },
      border,
    });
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

  it("opts a beam into looping and leaves the other borders still", () => {
    expect(effectAttributes(resolveEffect({ border: "beam" }))).toMatchObject({
      "data-border-effect": "beam",
      "data-effect-allow-continuous": "1",
    });
    expect(
      effectAttributes(resolveEffect({ border: "gradient" }))["data-effect-allow-continuous"],
    ).toBeUndefined();
  });
});
