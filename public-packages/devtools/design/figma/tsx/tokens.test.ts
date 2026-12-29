import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { project } from "../../../agents/skills/fixture.ts";
import { buildTokens } from "./tokens.ts";

describe("Figma TSX token catalog", () => {
  it("keeps live CSS roles rather than flattening matching values or responsive scales", () => {
    const tokens = buildTokens(resolve(import.meta.dirname, "../../../../.."));
    expect(tokens).toMatchObject({
      accent: "--accent",
      background: "--background",
      borderwidth: "--border-width",
      brandlightbackground: "--background",
      clrgray200: "--clr-gray-200",
      colorprimary: "--primary",
      controlsaccent: "--accent",
      effectglowblur: "--effect-glow-blur",
      foreground: "--foreground",
      primary: "--primary",
      primaryforeground: "--primary-foreground",
      radiusfull: "--radius-full",
      radiusm: "--radius-m",
      radiusmd: "--radius-md",
      radiussm: "--radius-sm",
      radiusxl: "--radius-xl",
      ring: "--ring",
      semanticborder: "--border",
      semanticprimary: "--primary",
      spacing10: "--spacing-10",
      spacingmd: "--spacing-md",
      spacingspacingsm: "--spacing-sm",
      textbase: "--text-base",
      textsm: "--text-sm",
    });
    expect(tokens.md).toBeUndefined();
    expect(tokens.headingsize).toBeUndefined();
    expect(tokens.bgrgb).toBeUndefined();
    expect(tokens.colorprimaryhover).toBeUndefined();
  });

  it("preserves explicit DTCG paths while omitting name collisions and unavailable declarations", ({
    onTestFinished,
  }) => {
    const client = project();
    onTestFinished(() => client.cleanup());
    const base = "public-packages/ui/tokens/";
    client.write(
      `${base}index.css`,
      ":root { --action-ink: #123; --actionink: #123; --legacy: #fff; --local: #456; }",
    );
    const common = { context: "base", family: "semantic", owner: "index.css", reason: "Test" };
    client.write(
      `${base}manifest.json`,
      JSON.stringify({
        inputs: ["index.css"],
        mappings: [
          {
            ...common,
            conversion: "hex-srgb",
            disposition: "exported",
            properties: [
              { css: "--action-ink", path: "semantic.label" },
              { css: "--actionink", path: "semantic.secondary" },
              "--missing",
            ],
            type: "color",
          },
          { ...common, disposition: "retired", properties: ["--legacy"] },
        ],
        schemaVersion: 1,
        sourceRoot: ".",
      }),
    );
    const tokens = buildTokens(client.root);
    expect(tokens.semanticlabel).toBe("--action-ink");
    expect(tokens.semanticsecondary).toBe("--actionink");
    expect(tokens.actionink).toBeUndefined();
    expect(tokens.missing).toBeUndefined();
    expect(tokens.legacy).toBeUndefined();
    expect(tokens.local).toBeUndefined();
  });
});
