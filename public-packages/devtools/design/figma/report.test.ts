import { lstat, mkdtemp, readFile, realpath, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { pageItems, readArtifact, writeArtifact } from "./report.ts";

describe("Figma reports", () => {
  it("binds a cursor to the revision and filters, without hiding artifact rows", () => {
    const rows = [1, 2, 3];
    const query = ["inspect", "100", "children"];
    const first = pageItems(rows, { limit: "2" }, query);
    expect(first.items).toEqual([1, 2]);
    expect(pageItems(rows, { cursor: first.nextCursor ?? "" }, query).items).toEqual([3]);
    expect(() => pageItems(rows, { cursor: first.nextCursor ?? "" }, ["inspect", "101"])).toThrow();
    expect(rows).toEqual([1, 2, 3]);
  });

  it("writes private files only on request and does not follow output symlinks", async () => {
    const dir = await mkdtemp(join(await realpath(tmpdir()), "figma-report-"));
    try {
      const file = join(dir, "report.json");
      const target = join(dir, "existing.txt");
      const link = join(dir, "alias.json");
      await writeFile(target, "untouched");
      await symlink(target, link);
      await expect(writeArtifact({ force: true, output: link }, { value: 1 })).rejects.toThrow();
      await expect(readArtifact(link)).rejects.toThrow();
      expect(await readFile(target, "utf8")).toBe("untouched");
      await expect(writeArtifact({}, { value: 1 })).resolves.toEqual([]);
      await expect(writeArtifact({ output: file }, { value: 1 })).resolves.toEqual([file]);
      expect((await lstat(file)).mode & 0o777).toBe(0o600);
      await expect(writeArtifact({ output: file }, { value: 2 })).rejects.toThrow();
      await writeArtifact({ force: true, output: file }, { value: 2 });
      expect(await readArtifact(file)).toEqual({ value: 2 });
    } finally {
      await rm(dir, { force: true, recursive: true });
    }
  });
});
