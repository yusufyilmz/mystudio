import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { auditTokens } from "./audit.ts";

const exported = {
  context: "base",
  conversion: "srgb",
  disposition: "exported",
  family: "color",
  owner: "index.css",
  reason: "Independent palette roles.",
  type: "color",
};

function audit(css: string, mappings: unknown[], externalReferences?: unknown[]) {
  const root = mkdtempSync(join(tmpdir(), "devtools-token-manifest-"));
  const file = join(root, "manifest.json");
  try {
    writeFileSync(join(root, "index.css"), css);
    writeFileSync(
      file,
      JSON.stringify({
        externalReferences,
        inputs: ["index.css"],
        mappings,
        schemaVersion: 1,
        sourceRoot: ".",
      }),
    );
    return auditTokens(file);
  } finally {
    rmSync(root, { force: true, recursive: true });
  }
}

describe("token ownership", () => {
  it("keeps roles with equal values independent and accepts a repeated role in another scope", () => {
    const report = audit(":root { --action: #123; --surface: #123; }\n.dark { --action: #abc; }", [
      { ...exported, properties: ["--action", "--surface"] },
    ]);
    expect(report.issues).toEqual([]);
    expect(report.ownership).toMatchObject([
      { context: "base", path: "color.action", property: "--action", type: "color" },
      { context: "base", path: "color.surface", property: "--surface", type: "color" },
    ]);
  });

  it("reports missing ownership and both sides of a duplicate target with locations", () => {
    const report = audit(":root {\n  --action: #123;\n  --surface: #123;\n  --other: #abc;\n}", [
      { ...exported, properties: ["--action", { css: "--surface", path: "color.action" }] },
    ]);
    expect(report.unclassified).toEqual(["--other"]);
    expect(report.issues).toMatchObject([
      { code: "unclassified", column: 3, file: "index.css", line: 4, property: "--other" },
      {
        code: "duplicate-path",
        column: 3,
        file: "index.css",
        line: 3,
        path: "color.action",
        property: "--surface",
        related: { column: 3, file: "index.css", line: 2, property: "--action" },
      },
    ]);
  });

  it("records external and optional references, and reports a required unresolved reference", () => {
    const report = audit(
      ":root { --action: var(--host); --surface: var(--optional, #123); --other: var(--typo); }",
      [{ ...exported, properties: ["--action", "--surface", "--other"] }],
      [{ owner: "Font loader", properties: ["--host"], reason: "Host-provided font stack." }],
    );
    expect(report.unresolved).toMatchObject([
      { fallback: true, property: "--optional" },
      { fallback: false, property: "--typo" },
    ]);
    expect(report.externalReferences).toMatchObject([
      { from: "--action", owner: "Font loader", property: "--host" },
    ]);
    expect(report.issues).toMatchObject([
      { code: "unresolved", file: "index.css", line: 1, property: "--typo" },
    ]);
  });

  it("rejects duplicate JSON keys before reading the replaced inputs", () => {
    const root = mkdtempSync(join(tmpdir(), "devtools-token-duplicate-"));
    const file = join(root, "manifest.json");
    try {
      writeFileSync(
        file,
        String.raw`{"schemaVersion":1,"sourceRoot":".","inputs":["first.css"],"inpu\u0074s":["second.css"]}`,
      );
      expect(() => auditTokens(file)).toThrow(/manifest\.json:1:\d+.*duplicate JSON key/i);
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });

  it("rejects malformed or duplicate map entries instead of silently overriding them", () => {
    expect(() => audit("", [{ ...exported, properties: ["--action", "--action"] }])).toThrow(
      /manifest\.json.*mappings\[0\].*--action/,
    );
    expect(() => audit("", [{ ...exported, properties: ["--action"], type: undefined }])).toThrow(
      /manifest\.json.*mappings\[0\].*type/,
    );
    expect(audit("", [{ ...exported, properties: ["--action"] }]).issues).toMatchObject([
      { code: "stale-mapping", file: "manifest.json", property: "--action" },
    ]);
  });
});
