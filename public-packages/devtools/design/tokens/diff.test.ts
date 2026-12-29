import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { diffTokens } from "./diff.ts";
import { buildExport } from "./export.ts";
import { writeOutputs } from "./outputs.ts";

const manifest = new URL("../../../ui/tokens/manifest.json", import.meta.url);

describe("token parity", () => {
  it("tracks semantic alias drift in a renamed resolver even if the color is unchanged", ({
    onTestFinished,
  }) => {
    const scratch = mkdtempSync(join(tmpdir(), "theme-diff-"));
    onTestFinished(() => rmSync(scratch, { force: true, recursive: true }));
    const config = decodeURIComponent(manifest.pathname);
    const exported = buildExport(config);
    const document = JSON.parse(exported.files.get("themes.resolver.json") ?? "{}");
    const { light } = document.modifiers.theme.contexts.studio[0];
    light.alternate = light["clr-cyan-300"];
    light.primary.$value = "{light.alternate}";
    const input = join(scratch, "candidate.resolver.json");
    writeFileSync(input, JSON.stringify(document));

    const result = diffTokens(config, input);
    expect(result.contexts).toBe(88);
    expect(result.differences).toContainEqual(
      expect.objectContaining({
        context: { brand: "none", mode: "light", theme: "studio" },
        kind: "alias",
        path: "light.primary",
      }),
    );
    expect(result.differences.some(({ kind }) => kind === "value")).toBe(false);
  });

  it("finds separate equal-color alias, density value and dark path differences", ({
    onTestFinished,
  }) => {
    const scratch = mkdtempSync(join(tmpdir(), "token-diff-"));
    onTestFinished(() => rmSync(scratch, { force: true, recursive: true }));
    const config = decodeURIComponent(manifest.pathname);
    const exported = buildExport(config);
    writeOutputs(scratch, exported.files);
    const input = join(scratch, exported.resolver);
    const clean = diffTokens(config, input);
    expect(clean).toMatchObject({
      compared: exported.ownership.length * 24,
      contexts: 24,
      differences: [],
      missing: 0,
      skipped: 0,
      unsupported: 0,
    });

    const update = (
      file: string,
      edit: (document: Record<string, Record<string, { $value: unknown }>>) => void,
    ) => {
      const absolute = join(scratch, file);
      const document = JSON.parse(readFileSync(absolute, "utf8"));
      edit(document);
      writeFileSync(absolute, JSON.stringify(document));
    };
    update("mode-light.tokens.json", (json) => {
      const primary = json.semantic?.primary;
      if (!primary) throw new Error("Missing fixture alias.");
      primary.$value = "{palette.clr-studio-3}";
    });
    update("density-compact.tokens.json", (json) => {
      const md = json.spacing?.["spacing-md"];
      if (!md) throw new Error("Missing fixture dimension.");
      md.$value = { unit: "rem", value: 1 };
    });
    update("mode-dark.tokens.json", (json) => {
      if (!json.semantic) throw new Error("Missing fixture group.");
      json.semantic = Object.fromEntries(
        Object.entries(json.semantic).filter(([name]) => name !== "muted-foreground"),
      );
    });
    const changed = diffTokens(config, input);
    expect(changed.differences).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          context: expect.objectContaining({ mode: "light" }),
          kind: "alias",
          path: "semantic.primary",
        }),
        expect.objectContaining({
          context: expect.objectContaining({ density: "compact" }),
          kind: "value",
          path: "spacing.spacing-md",
        }),
        expect.objectContaining({
          context: expect.objectContaining({ mode: "dark" }),
          kind: "missing",
          path: "semantic.muted-foreground",
        }),
      ]),
    );
    expect(
      changed.differences.some(({ kind, path }) => kind === "value" && path === "semantic.primary"),
    ).toBe(false);
  });
});
