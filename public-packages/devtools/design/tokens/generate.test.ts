import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { formatCssValue } from "./css-value.ts";
import { buildExport } from "./export.ts";
import { generateTokens } from "./generate.ts";
import { writeOutputs } from "./outputs.ts";

vi.mock("node:fs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs")>();
  return { ...actual, renameSync: vi.fn(actual.renameSync) };
});

function fixture(onTestFinished: (cleanup: () => void) => void) {
  const root = mkdtempSync(join(tmpdir(), "dtcg-generate-"));
  onTestFinished(() => rmSync(root, { force: true, recursive: true }));
  const config = join(root, "manifest.json");
  const source = `
:root {
  --medium: 1rem;
  --small: 4px;
  --fast: 0.15s;
  --bouncy: cubic-bezier(0.3, 1.56, 0.6, 1);
  --default-ease: var(--bouncy);
  --local: calc(4px * 2);
}
[data-spacing="compact"] { --medium: 0.7rem; }
[data-spacing="compact"] { --medium: 0.75rem; }
[data-spacing="comfortable"],
[data-spacing="legacy"] { --medium: 1rem; }
`;
  writeFileSync(join(root, "source.css"), source);
  const scope = (group: string, value: string) => ({ group, scope: [value] });
  const disposition = (
    family: string,
    context: string,
    type: string,
    conversion: string,
    properties: string[],
  ) => ({
    context,
    conversion,
    disposition: "exported",
    family,
    owner: "source.css",
    properties,
    reason: "Fixture source",
    type,
  });
  writeFileSync(
    config,
    JSON.stringify({
      inputs: ["source.css"],
      mappings: [
        disposition("spacing", "density", "dimension", "preserve-unit", ["--medium"]),
        disposition("radius", "base", "dimension", "preserve-unit", ["--small"]),
        disposition("motion", "base", "duration", "duration-or-alias", ["--fast"]),
        disposition("motion", "base", "cubicBezier", "bezier-or-alias", [
          "--bouncy",
          "--default-ease",
        ]),
        {
          context: "base",
          disposition: "runtime",
          family: "computed",
          owner: "source.css",
          properties: ["--local"],
          reason: "CSS computation",
        },
      ],
      profile: {
        axes: [
          {
            attribute: "spacing",
            contexts: ["compact", "comfortable"],
            default: "comfortable",
            name: "density",
          },
        ],
        generation: {
          families: ["spacing", "radius", "motion"],
          typescript: {
            motionDurations: { fast: { format: "milliseconds", path: "motion.fast" } },
            motionEasings: { emphasized: { format: "value", path: "motion.bouncy" } },
          },
        },
        name: "fixture",
        rules: [
          scope("base", ":root"),
          { ...scope("density", ":root"), axis: "density", context: "comfortable" },
          { ...scope("density", '[data-spacing="compact"]'), axis: "density", context: "compact" },
          {
            ...scope("density", '[data-spacing="comfortable"],\n[data-spacing="legacy"]'),
            axis: "density",
            context: "comfortable",
          },
        ],
      },
      schemaVersion: 1,
      sourceRoot: ".",
    }),
  );
  const baseline = buildExport(config);
  const inputDir = join(root, "input");
  writeOutputs(inputDir, baseline.files);
  const input = join(inputDir, baseline.resolver);
  return { config, input, inputDir, out: join(root, "out"), root };
}

describe("candidate token generation", () => {
  it("preserves authored CSS units, aliases and source scope order and generates typed motion constants", ({
    onTestFinished,
  }) => {
    const options = fixture(onTestFinished);
    const { out } = options;
    expect(generateTokens({ ...options, check: true }).changed).toEqual([
      "candidate.css",
      "motion.ts",
    ]);
    expect(existsSync(out)).toBe(false);
    expect(generateTokens(options).changed).toEqual(["candidate.css", "motion.ts"]);
    const css = readFileSync(join(out, "candidate.css"), "utf8");
    expect(css).toContain("--medium: 1rem;");
    expect(css).toContain("--small: 4px;");
    expect(css).toContain("--fast: 0.15s;");
    expect(css).toContain("--default-ease: var(--bouncy);");
    expect(css).not.toContain("--local:");
    const compact = css.slice(
      css.indexOf('[data-spacing="compact"]'),
      css.indexOf('[data-spacing="comfortable"]'),
    );
    expect(compact).toContain("--medium: 0.75rem;");
    expect(compact.lastIndexOf("--medium:")).toBe(compact.lastIndexOf("--medium: 0.75rem;"));
    expect(css).toContain('[data-spacing="comfortable"],\n[data-spacing="legacy"]');
    expect(css.indexOf(":root")).toBeLessThan(css.indexOf('[data-spacing="compact"]'));
    expect(css.indexOf('[data-spacing="compact"]')).toBeLessThan(
      css.indexOf('[data-spacing="comfortable"]'),
    );
    const typescript = readFileSync(join(out, "motion.ts"), "utf8");
    expect(typescript).toContain("export const motionDurations");
    expect(typescript).toContain("fast: 150");
    expect(typescript).toContain("emphasized: [0.3, 1.56, 0.6, 1]");
    expect(generateTokens({ ...options, check: true }).changed).toEqual([]);
    expect(generateTokens(options).changed).toEqual([]);
    writeFileSync(
      join(options.inputDir, "density-compact.tokens.json"),
      JSON.stringify({
        spacing: { medium: { $type: "dimension", $value: { unit: "rem", value: 0.8 } } },
      }),
    );
    expect(generateTokens(options).changed).toEqual(["candidate.css"]);
    expect(readFileSync(join(out, "candidate.css"), "utf8")).toContain("--medium: 0.8rem;");
  });

  it("returns status 1 for stale candidates and preserves unrelated files while checking and repairing", ({
    onTestFinished,
  }) => {
    const options = fixture(onTestFinished);
    const { config, input, out } = options;
    generateTokens(options);
    const css = join(out, "candidate.css");
    writeFileSync(css, "stale\n");
    writeFileSync(join(out, "notes.txt"), "keep\n");
    const result = spawnSync(
      process.execPath,
      [
        join(import.meta.dirname, "generate-cli.ts"),
        "--config",
        config,
        "--input",
        input,
        "--out",
        out,
        "--check",
      ],
      { encoding: "utf8" },
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("candidate.css");
    expect(readFileSync(css, "utf8")).toBe("stale\n");
    expect(generateTokens(options).changed).toEqual(["candidate.css"]);
    expect(readFileSync(join(out, "notes.txt"), "utf8")).toBe("keep\n");
  });

  it("makes no writes when a late context is invalid", ({ onTestFinished }) => {
    const options = fixture(onTestFinished);
    generateTokens(options);
    const css = join(options.out, "candidate.css");
    const previous = readFileSync(css, "utf8");
    writeFileSync(
      join(options.inputDir, "density-comfortable.tokens.json"),
      JSON.stringify({
        spacing: { medium: { $type: "dimension", $value: { unit: "turn", value: 1 } } },
      }),
    );
    expect(() => generateTokens(options)).toThrow(/density-comfortable.*unit/);
    expect(readFileSync(css, "utf8")).toBe(previous);
  });

  it("rejects escaping writes and preserves even empty input source documents", ({
    onTestFinished,
  }) => {
    const options = fixture(onTestFinished);
    const target = join(options.root, "notes.txt");
    writeFileSync(target, "untouched\n");
    mkdirSync(options.out);
    symlinkSync(target, join(options.out, "candidate.css"));
    expect(() => generateTokens(options)).toThrow(/candidate\.css/);
    expect(readFileSync(target, "utf8")).toBe("untouched\n");
    const doc = JSON.parse(readFileSync(options.input, "utf8")) as {
      sets: { base: { sources: unknown[] } };
    };
    doc.sets.base.sources.push({ $ref: "./candidate.css" });
    writeFileSync(options.input, JSON.stringify(doc));
    const empty = join(options.inputDir, "candidate.css");
    writeFileSync(empty, "{}");
    expect(() => generateTokens({ ...options, out: options.inputDir })).toThrow(
      /overwrite input.*candidate\.css/,
    );
    expect(readFileSync(empty, "utf8")).toBe("{}");
  });

  it("rolls back replacements after the first candidate has been installed", async ({
    onTestFinished,
  }) => {
    const options = fixture(onTestFinished);
    generateTokens(options);
    writeFileSync(join(options.out, "candidate.css"), "previous CSS\n");
    writeFileSync(join(options.out, "motion.ts"), "previous TypeScript\n");
    const actual = await vi.importActual<typeof import("node:fs")>("node:fs");
    const rename = vi.mocked(renameSync);
    const installs: string[] = [];
    rename.mockImplementation((source, destination) => {
      if (String(source).includes("/pending/")) {
        installs.push(basename(String(destination)));
        if (basename(String(destination)) === "motion.ts")
          throw new Error("simulated write failure");
      }
      actual.renameSync(source, destination);
    });
    onTestFinished(() => {
      rename.mockImplementation(actual.renameSync);
    });
    expect(() => generateTokens(options)).toThrow("simulated write failure");
    expect(installs).toEqual(["candidate.css", "motion.ts"]);
    expect(readFileSync(join(options.out, "candidate.css"), "utf8")).toBe("previous CSS\n");
    expect(readFileSync(join(options.out, "motion.ts"), "utf8")).toBe("previous TypeScript\n");
    expect(readdirSync(options.out).sort()).toEqual(["candidate.css", "motion.ts"]);
  });

  it("converts authored values back to CSS without rounding units or byte colors", () => {
    const paths = new Map([["motion.bouncy", "--bouncy"]]);
    expect(formatCssValue("{motion.bouncy}", "bezier-or-alias", paths)).toBe("var(--bouncy)");
    expect(formatCssValue({ $ref: "#/motion/bouncy/$value" }, "bezier-or-alias", paths)).toBe(
      "var(--bouncy)",
    );
    expect(formatCssValue({ unit: "rem", value: 0 }, "preserve-unit", paths)).toBe("0rem");
    expect(formatCssValue(0.29, "percent-ratio", paths)).toBe("29%");
    expect(formatCssValue([0, 0, 1, 1], "linear-bezier-or-alias", paths)).toBe("linear");
    expect(
      formatCssValue(
        { alpha: 247 / 255, colorSpace: "srgb", components: [246 / 255, 237 / 255, 223 / 255] },
        "hex-srgb",
        paths,
      ),
    ).toBe("#f6eddff7");
  });
});
