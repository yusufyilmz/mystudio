import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { recipeOutput } from "./recipes.ts";

describe("effect recipe index", () => {
  it("uses audited CSS properties and detects a missing recipe before generating", ({
    onTestFinished,
  }) => {
    const scratch = mkdtempSync(join(tmpdir(), "dtcg-recipes-"));
    onTestFinished(() => rmSync(scratch, { force: true, recursive: true }));
    const config = join(scratch, "manifest.json");
    const css = join(scratch, "tokens.css");
    writeFileSync(css, ":root { --artwork-default: 8px; }");
    writeFileSync(
      config,
      JSON.stringify({
        inputs: ["tokens.css"],
        recipes: { groups: [["Artwork", ["artwork-default"]]], output: "effect-recipes.ts" },
        schemaVersion: 1,
        sourceRoot: ".",
      }),
    );
    expect(recipeOutput(config)).toMatchObject({
      content: expect.stringContaining('["Artwork", "artwork-default"]'),
      path: join(realpathSync(scratch), "effect-recipes.ts"),
    });
    writeFileSync(css, ":root { --different: 8px; }");
    expect(() => recipeOutput(config)).toThrow(/--artwork-default/);
  });
});
