import { describe, expect, it, vi } from "vitest";

import { accessibility } from "./accessibility.ts";

const { spawnSync } = vi.hoisted(() => ({ spawnSync: vi.fn() }));
vi.mock(import("node:child_process"), () => ({ spawnSync }));
vi.mock(import("../../shared/settings.ts"), () => ({
  settings: { health: { accessibility: ["src"], sources: ["unused"] } },
}));
vi.mock(import("../../shared/cli/run.ts"), () => ({
  toolCommand: (name, args): [string, string[]] => [name, args],
}));

describe("health accessibility", () => {
  it("sorts accessibility findings and ignores unrelated diagnostics", () => {
    spawnSync.mockReturnValueOnce({
      status: 1,
      stdout: JSON.stringify({
        diagnostics: [
          { category: "lint/a11y/useAltText", location: { path: "src/z.tsx", start: { line: 8 } } },
          { category: "lint/style/useConst", location: { path: "src/a.tsx", start: { line: 2 } } },
          {
            category: "lint/a11y/useButtonType",
            location: { path: "src/a.tsx", start: { line: 5 } },
          },
        ],
      }),
    });

    expect(accessibility()).toMatchObject({
      findings: ["src/a.tsx:5 lint/a11y/useButtonType", "src/z.tsx:8 lint/a11y/useAltText"],
      name: "check:accessibility",
      status: "review",
    });
    expect(spawnSync).toHaveBeenLastCalledWith(
      "biome",
      ["lint", "--only=a11y", "--reporter=json", "--max-diagnostics=none", "src"],
      expect.objectContaining({ encoding: "utf8" }),
    );
  });

  it("fails when Biome exits unsuccessfully without accessibility findings", () => {
    spawnSync.mockReturnValueOnce({
      status: 1,
      stdout: JSON.stringify({ diagnostics: [{ category: "lint/style/useConst" }] }),
    });

    expect(accessibility).toThrow("Biome failed");
  });
});
