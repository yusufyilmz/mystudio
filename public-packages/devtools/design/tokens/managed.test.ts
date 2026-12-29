import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { manageTokens } from "./managed.ts";

describe("authored token outputs", () => {
  it("reports both stale projections without writing, then refreshes only the authored timing", ({
    onTestFinished,
  }) => {
    const dir = mkdtempSync(join(tmpdir(), "dtcg-managed-"));
    onTestFinished(() => rmSync(dir, { force: true, recursive: true }));
    mkdirSync(join(dir, "src", "styles", "tokens"), { recursive: true });
    mkdirSync(join(dir, "src", "motion"), { recursive: true });
    const output = join(dir, "src", "motion", "tokens.ts");
    const config = join(dir, "manifest.json");
    const input = join(dir, "time.tokens.json");
    const css = join(dir, "src", "styles", "tokens", "timing.css");
    const unrelated = join(dir, "src", "motion", "README.md");
    const writeTiming = (value: number) =>
      writeFileSync(
        input,
        JSON.stringify({
          motion: { "transition-base": { $type: "duration", $value: { unit: "ms", value } } },
        }),
      );
    writeTiming(200);
    writeFileSync(unrelated, "Local notes\n");
    writeFileSync(
      css,
      `:root {
  /* dtcg:begin timing */
  --transition-base: 200ms;
  /* dtcg:end timing */
  --local: 1;
}
`,
    );
    writeFileSync(
      config,
      JSON.stringify({
        authoring: {
          layers: [{ families: ["motion"], file: "time.tokens.json", source: "base.tokens.json" }],
          regions: [
            {
              families: ["motion"],
              file: "src/styles/tokens/timing.css",
              id: "timing",
              source: "base.tokens.json",
            },
          ],
        },
        inputs: ["src/styles/tokens/timing.css"],
        mappings: [
          {
            context: "base",
            conversion: "preserve-unit",
            disposition: "exported",
            family: "motion",
            owner: "src/styles/tokens/timing.css",
            properties: ["--transition-base"],
            reason: "Managed duration.",
            type: "duration",
          },
        ],
        profile: {
          axes: [],
          generation: {
            families: ["motion"],
            managedTypeScript: "src/motion/tokens.ts",
            typescript: {
              motionDurations: { base: { format: "milliseconds", path: "motion.transition-base" } },
            },
          },
          name: "test",
          rules: [{ group: "base", scope: [":root"] }],
        },
        schemaVersion: 1,
        sourceRoot: "src/styles/tokens",
      }),
    );
    expect(manageTokens(config).changed).toHaveLength(1);
    expect(manageTokens(config, true).changed).toEqual([]);

    writeTiming(250);
    const before = [readFileSync(css, "utf8"), readFileSync(output, "utf8")];
    expect(manageTokens(config, true).changed).toHaveLength(2);
    expect([readFileSync(css, "utf8"), readFileSync(output, "utf8")]).toEqual(before);
    expect(manageTokens(config).changed).toHaveLength(2);
    expect(readFileSync(css, "utf8")).toContain("--transition-base: 250ms;");
    expect(readFileSync(css, "utf8")).toContain("--local: 1;");
    expect(readFileSync(output, "utf8")).toContain("base: 250");
    expect(readFileSync(unrelated, "utf8")).toBe("Local notes\n");
    expect(manageTokens(config, true).changed).toEqual([]);
  });
});
