import { mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { createPathIndex, exactCasePath } from "./real-case.ts";

describe("exact case paths", () => {
  const fixtures: string[] = [];
  afterEach(() => {
    for (const root of fixtures.splice(0)) rmSync(root, { force: true, recursive: true });
  });
  it("returns the name as it is stored on disk", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "conventions-case-")));
    fixtures.push(root);
    mkdirSync(join(root, "src/lib"), { recursive: true });
    writeFileSync(join(root, "src/lib/Widget.test.ts"), "export {};\n");
    expect(exactCasePath(root, "src/lib/Widget.test.ts")).toBe("src/lib/Widget.test.ts");
    expect(exactCasePath(root, "src/lib/widget.test.ts")).toBe("src/lib/Widget.test.ts");
  });

  it("returns undefined for a missing file", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "conventions-case-")));
    fixtures.push(root);
    expect(exactCasePath(root, "src/missing.ts")).toBeUndefined();
  });
  it("uses one directory listing across exact and folded paths", () => {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "conventions-case-")));
    fixtures.push(root);
    mkdirSync(join(root, "src/lib"), { recursive: true });
    writeFileSync(join(root, "src/lib/File.ts"), "");
    const read = vi.fn((path: string) => readdirSync(path, { withFileTypes: true }));
    const index = createPathIndex(root, read);
    expect(index.exact("src/lib/File.ts")).toBe("src/lib/File.ts");
    expect(index.exact("src/lib/file.ts")).toBe("src/lib/File.ts");
    expect(index.exact("src/lib/missing.ts")).toBeUndefined();
    expect(read.mock.calls.map(([path]) => path)).toEqual([
      root,
      join(root, "src"),
      join(root, "src/lib"),
    ]);
  });
});
