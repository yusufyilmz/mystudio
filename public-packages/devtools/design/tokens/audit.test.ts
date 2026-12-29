import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { auditTokens } from "./audit.ts";

const fixtures: string[] = [];

function fixture(files: Record<string, string>, externalImports: string[] = []) {
  const root = mkdtempSync(join(tmpdir(), "devtools-token-audit-"));
  fixtures.push(root);
  for (const [file, contents] of Object.entries(files)) writeFileSync(join(root, file), contents);
  const config = join(root, "manifest.json");
  writeFileSync(
    config,
    JSON.stringify({ externalImports, inputs: ["index.css"], schemaVersion: 1, sourceRoot: "." }),
  );
  return { config, root };
}

afterEach(() => {
  for (const root of fixtures.splice(0)) rmSync(root, { force: true, recursive: true });
});

describe("token inventory", () => {
  it("preserves scope, source, order, fallbacks and resets across repeated imports", () => {
    const files = {
      "index.css": [
        '@import "framework";',
        '@import "./shared.css" layer(tokens) screen;',
        ":root { --ink: #123; }",
        "@media (prefers-color-scheme: dark) {",
        "  [data-mode=dark] { --ink:  var(--missing, var(--base)) !important; }",
        "}",
        '@import url("./shared.css");',
      ].join("\n"),
      "shared.css": ':root { --base: #abc; --previous: initial; --label: "var(--fake)"; }',
    };
    const { config, root } = fixture(files, ["framework"]);
    const originalConfig = readFileSync(config, "utf8");

    const report = auditTokens(config);

    expect(report.counts).toEqual({ declarations: 8, files: 2, multipleValues: 1, properties: 4 });
    expect(report.files).toEqual(["index.css", "shared.css"]);
    expect(report.imports).toMatchObject([
      { external: true, file: "index.css", line: 1, specifier: "framework" },
      {
        conditions: "layer(tokens) screen",
        line: 2,
        specifier: "./shared.css",
        target: "shared.css",
      },
      { conditions: "", line: 7, specifier: "./shared.css", target: "shared.css" },
    ]);
    expect(report.declarations.map(({ property, order }) => [order, property])).toEqual([
      [1, "--base"],
      [2, "--previous"],
      [3, "--label"],
      [4, "--ink"],
      [5, "--ink"],
      [6, "--base"],
      [7, "--previous"],
      [8, "--label"],
    ]);
    expect(report.declarations[4]).toMatchObject({
      ancestry: ["@media (prefers-color-scheme: dark)", "[data-mode=dark]"],
      column: 22,
      file: "index.css",
      important: true,
      line: 5,
      property: "--ink",
      references: [
        { fallback: true, property: "--missing" },
        { fallback: false, property: "--base" },
      ],
      value: "var(--missing, var(--base))",
    });
    expect(report.declarations[1]).toMatchObject({ reset: "initial", via: [{ line: 2 }] });
    expect(report.declarations[6]).toMatchObject({ reset: "initial", via: [{ line: 7 }] });
    expect(report.declarations[2]?.references).toEqual([]);
    expect(report.declarations[0]?.ancestry).toEqual([":root"]);
    expect(report.unresolved).toMatchObject([{ fallback: true, line: 5, property: "--missing" }]);
    expect(readFileSync(config, "utf8")).toBe(originalConfig);
    for (const [name, contents] of Object.entries(files)) {
      expect(readFileSync(join(root, name), "utf8")).toBe(contents);
    }
  });

  it("matches escaped declaration names and references by their CSS identity", () => {
    const { config } = fixture({
      "index.css": String.raw`:root { \2d -f\6f o: 1; --bar: var(--foo); --baz: var(--f\6f o); }`,
    });
    const report = auditTokens(config);
    expect(report.declarations.map(({ property }) => property)).toEqual([
      "--foo",
      "--bar",
      "--baz",
    ]);
    expect(report.unresolved).toEqual([]);
  });

  it("retains Tailwind resets and traces registered initial values separately", () => {
    const { config } = fixture({
      "index.css": [
        "@theme { --color-*: initial; }",
        '@property --angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }',
        ":root { --rotation: var(--angle); }",
      ].join("\n"),
    });
    const report = auditTokens(config);
    expect(report.counts.declarations).toBe(2);
    expect(report.declarations[0]).toMatchObject({ property: "--color-*", reset: "initial" });
    expect(report.registrations).toMatchObject([
      { initialValue: "0deg", line: 2, property: "--angle" },
    ]);
    expect(report.unresolved).toEqual([]);
  });

  it("reports an import cycle with the active chain", () => {
    const { config } = fixture({
      "index.css": '@import "other.css";',
      "other.css": '@import "./index.css";',
    });
    expect(() => auditTokens(config)).toThrow(
      /other\.css:1:1.*index\.css -> other\.css -> index\.css/,
    );
  });

  it("rejects lexical and symlink escapes before reading an import", () => {
    const { config, root } = fixture({ "index.css": '@import "../outside.css";' });
    expect(() => auditTokens(config)).toThrow(/index\.css:1:1.*outside.*sourceRoot/);
    const outside = fixture({ "index.css": ":root { --outside: 1; }" });
    symlinkSync(join(outside.root, "index.css"), join(root, "link.css"));
    writeFileSync(join(root, "index.css"), '@import "link.css";');
    expect(() => auditTokens(config)).toThrow(/index\.css:1:1.*link\.css.*sourceRoot/);
  });

  it("reports the source location for an unlisted non-local import", () => {
    const { config } = fixture({ "index.css": "@import url(https://example.test/tokens.css);" });
    expect(() => auditTokens(config)).toThrow(/index\.css:1:1.*https:\/\/example\.test/);
  });
});
