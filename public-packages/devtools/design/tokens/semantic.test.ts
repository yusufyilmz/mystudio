import { describe, expect, it } from "vitest";

import { semanticResolver } from "./semantic.ts";

const spec = {
  brandRoles: ["ring"],
  brandScope: '[data-brand="{brand}"][data-mode="{mode}"]',
  brands: ["blue"],
  inherited: ["foreground"],
  roles: ["surface", "foreground", "ring", "border"],
  scopes: [":root", '[data-theme="{theme}"][data-mode="{mode}"]'],
  themes: ["paper", "studio"],
};

function fixture() {
  const values = (scope: string, rules: Record<string, string>) =>
    Object.entries(rules).map(([property, value]) => ({ ancestry: [scope], property, value }));
  return [
    ...values(":root", { "--foreground": "#101010", "--ink": "12 34 56" }),
    ...["light", "dark"].flatMap((mode) => [
      ...values(`[data-brand="blue"][data-mode="${mode}"]`, {
        "--ring": "#00f",
        "--surface": "#000",
      }),
      ...spec.themes.flatMap((theme) =>
        values(`[data-theme="${theme}"][data-mode="${mode}"]`, {
          "--border": "color-mix(in srgb, var(--surface) 14%, transparent)",
          "--ring": "var(--surface)",
          "--surface": "rgb(var(--ink))",
        }),
      ),
    ]),
  ];
}

describe("semantic theme resolver", () => {
  it("keeps authored aliases, mode routing and precise mix alpha, allowing only reviewed brand overrides", () => {
    const doc = semanticResolver(spec, fixture());
    expect(doc.modifiers.theme.contexts.paper?.[0]).toMatchObject({
      light: {
        border: { $value: { alpha: 0.14, components: [12 / 255, 34 / 255, 56 / 255] } },
        ring: { $value: "{light.surface}" },
        surface: { $value: "{light.ink}" },
      },
    });
    expect(doc.modifiers.mode.contexts.dark?.[0]).toMatchObject({
      semantic: { surface: { $value: "{dark.surface}" } },
    });
    expect(doc.modifiers.brand.contexts.blue?.[0]).not.toHaveProperty("light.surface");
  });
  it("rejects a missing role, cycles and an unevaluated color formula", () => {
    const incomplete = fixture().filter(
      (d) =>
        d.property !== "--border" || d.ancestry[0] !== '[data-theme="studio"][data-mode="dark"]',
    );
    expect(() => semanticResolver(spec, incomplete)).toThrow(/studio.*dark.*border/);
    const change = (value: string) =>
      fixture().map((d) => (d.property === "--surface" ? { ...d, value } : d));
    expect(() => semanticResolver(spec, change("var(--ring)"))).toThrow(/cycl/i);
    expect(() => semanticResolver(spec, change("currentColor"))).toThrow(/currentColor/);
  });
});
