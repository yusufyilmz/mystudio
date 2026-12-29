import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { convertValue } from "./convert.ts";
import { buildExport } from "./export.ts";

describe("CSS token export", () => {
  it("preserves units, authored paths and light and dark as separate sources", ({
    onTestFinished,
  }) => {
    const dir = mkdtempSync(join(tmpdir(), "token-export-"));
    onTestFinished(() => rmSync(dir, { force: true, recursive: true }));
    const config = join(dir, "manifest.json");
    writeFileSync(
      join(dir, "base.css"),
      `
      :root { --size: 1rem; --red: #993311aa; --blue: 16 32 64; }
      [data-mode="light"] { --ink: var(--red); }
      [data-mode="dark"] { --ink: var(--blue); }
    `,
    );
    writeFileSync(
      config,
      JSON.stringify({
        inputs: ["base.css"],
        mappings: [
          {
            context: "base",
            conversion: "preserve-unit",
            disposition: "exported",
            family: "scale",
            owner: "base.css",
            properties: ["--size"],
            reason: "scale",
            type: "dimension",
          },
          {
            context: "base",
            conversion: "srgb",
            disposition: "exported",
            family: "color",
            owner: "base.css",
            properties: ["--red", "--blue"],
            reason: "color",
            type: "color",
          },
          {
            context: "scheme",
            conversion: "alias",
            disposition: "exported",
            family: "role",
            owner: "base.css",
            properties: ["--ink"],
            reason: "role",
            type: "color",
          },
        ],
        profile: {
          axes: [
            { attribute: "mode", contexts: ["light", "dark"], default: "light", name: "mode" },
          ],
          name: "test",
          rules: [
            { group: "base", scope: [":root"] },
            { axis: "mode", context: "light", group: "scheme", scope: ['[data-mode="light"]'] },
            { axis: "mode", context: "dark", group: "scheme", scope: ['[data-mode="dark"]'] },
          ],
        },
        schemaVersion: 1,
        sourceRoot: ".",
      }),
    );
    const first = buildExport(config);
    const json = (file: string) => JSON.parse(first.files.get(file) ?? "");
    expect(json("base.tokens.json")).toEqual({
      color: {
        blue: {
          $type: "color",
          $value: { alpha: 1, colorSpace: "srgb", components: [16 / 255, 32 / 255, 64 / 255] },
        },
        red: {
          $type: "color",
          $value: {
            alpha: 170 / 255,
            colorSpace: "srgb",
            components: [153 / 255, 51 / 255, 17 / 255],
          },
        },
      },
      scale: { size: { $type: "dimension", $value: { unit: "rem", value: 1 } } },
    });
    expect(json("mode-light.tokens.json").role.ink.$value).toBe("{color.red}");
    expect(json("mode-dark.tokens.json").role.ink.$value).toBe("{color.blue}");
    expect(json("test.resolver.json").resolutionOrder).toEqual([
      { $ref: "#/sets/base" },
      { $ref: "#/modifiers/mode" },
    ]);
    expect(buildExport(config).files).toEqual(first.files);
    writeFileSync(
      join(dir, "base.css"),
      `:root { --size: 1rem; --red: #993311aa; --blue: 16 32 64; } [data-mode="light"] { --ink: var(--red); }`,
    );
    expect(() => buildExport(config)).toThrow(/role\.ink.*mode=dark/);
  });

  it("uses explicit conversions and rejects an unrepresentable type or alias", () => {
    const aliases = new Map([["--other", "family.other"]]);
    expect(convertValue("35%", "number", "percent-ratio", aliases)).toBe(0.35);
    expect(convertValue("0ms", "duration", "duration-or-alias", aliases)).toEqual({
      unit: "ms",
      value: 0,
    });
    expect(convertValue("linear", "cubicBezier", "linear-bezier-or-alias", aliases)).toEqual([
      0, 0, 1, 1,
    ]);
    expect(convertValue("var(--other)", "color", "alias", aliases)).toBe("{family.other}");
    expect(() => convertValue("1deg", "dimension", "preserve-unit", aliases)).toThrow(/dimension/);
    expect(() => convertValue("var(--unknown)", "color", "alias", aliases)).toThrow(/--unknown/);
    expect(() => convertValue("var(--other, #fff)", "color", "alias", aliases)).toThrow(/color/);
  });
});
