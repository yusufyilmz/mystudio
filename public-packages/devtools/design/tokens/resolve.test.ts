import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { resolveTokens } from "./resolve.ts";

describe("resolveTokens", () => {
  it("resolves aliases after merging ordered local sources and retains their authored targets", ({
    onTestFinished,
  }) => {
    const root = mkdtempSync(join(tmpdir(), "dtcg-resolve-"));
    onTestFinished(() => rmSync(root, { force: true, recursive: true }));
    const write = (file: string, value: unknown) =>
      writeFileSync(join(root, file), JSON.stringify(value));
    mkdirSync(join(root, "overrides"));
    write("app.resolver.json", {
      modifiers: {
        density: {
          contexts: {
            compact: [{ $ref: "./overrides/compact.json#/tokens" }],
            regular: [],
          },
          default: "regular",
        },
        tone: { contexts: { high: [], low: [] } },
      },
      resolutionOrder: [
        { $ref: "#/sets/base" },
        { $ref: "#/modifiers/density" },
        { $ref: "#/modifiers/tone" },
      ],
      sets: {
        base: {
          sources: [
            {
              spacer: {
                $type: "dimension",
                action: { $value: "{spacer.unit}" },
                toolbar: {
                  $extensions: { "example.org": { designId: "123" } },
                  $value: "{spacer.action}",
                },
                unit: { $value: { unit: "rem", value: 1 } },
              },
            },
          ],
        },
      },
      version: "2025.10",
    });
    write("overrides/compact.json", {
      tokens: { spacer: { unit: { $value: { unit: "px", value: 12 } } } },
    });
    const input = join(root, "app.resolver.json");
    const results = resolveTokens(input);
    expect(results.map(({ context }) => context)).toEqual([
      { density: "compact", tone: "high" },
      { density: "compact", tone: "low" },
      { density: "regular", tone: "high" },
      { density: "regular", tone: "low" },
    ]);
    const first = results[0]?.tokens.get("spacer.toolbar");
    expect(first).toMatchObject({
      alias: "spacer.action",
      authored: "{spacer.action}",
      extensions: { "example.org": { designId: "123" } },
      pointer: "/sets/base/sources/0/spacer/toolbar",
      type: "dimension",
      value: { unit: "px", value: 12 },
    });
    expect(results[0]?.tokens.get("spacer.unit")).toMatchObject({
      pointer: "/tokens/spacer/unit",
      source: expect.stringMatching(/overrides\/compact\.json$/),
    });
    const [regular] = resolveTokens(input, { tone: "high" });
    expect(regular?.context).toEqual({ density: "regular", tone: "high" });
    expect(regular?.tokens.get("spacer.toolbar")?.value).toEqual({ unit: "rem", value: 1 });
    expect(() => resolveTokens(input, {})).toThrow(/required.*tone/i);
    expect(() => resolveTokens(input, { tone: "blue" })).toThrow(/tone.*blue/);
    expect(() => resolveTokens(input, { missing: "unknown", tone: "low" })).toThrow(
      /unknown.*missing/i,
    );
  });

  it("reads a referenced set relative to its containing resolver and decodes pointer escapes", ({
    onTestFinished,
  }) => {
    const root = mkdtempSync(join(tmpdir(), "dtcg-resolve-"));
    onTestFinished(() => rmSync(root, { force: true, recursive: true }));
    const write = (file: string, value: unknown) =>
      writeFileSync(join(root, file), JSON.stringify(value));
    mkdirSync(join(root, "shared"));
    write("app.resolver.json", {
      resolutionOrder: [{ $ref: "#/sets/base" }],
      sets: { base: { sources: [{ $ref: "./shared/common.json#/sets/foundation~1default" }] } },
      version: "2025.10",
    });
    write("shared/common.json", {
      sets: { "foundation/default": { sources: [{ $ref: "./base.json" }] } },
    });
    write("shared/base.json", {
      timing: {
        $type: "cubicBezier",
        bouncy: { $value: [0.3, -0.5, 0.6, 1.56] },
      },
    });
    expect(
      resolveTokens(join(root, "app.resolver.json"))[0]?.tokens.get("timing.bouncy"),
    ).toMatchObject({
      type: "cubicBezier",
      value: [0.3, -0.5, 0.6, 1.56],
    });
  });
});
