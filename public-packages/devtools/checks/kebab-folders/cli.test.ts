import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { describe, expect, it } from "vitest";

import { project } from "../../agents/skills/fixture.ts";

function kebab(cwd: string, ...args: string[]) {
  return spawnSync(
    process.execPath,
    [join(import.meta.dirname, "../../cli/index.ts"), "check", "kebab-folders", ...args],
    { cwd, encoding: "utf8" },
  );
}

function snapshot(root: string) {
  return new Map(
    readdirSync(root, { recursive: true, withFileTypes: true }).map((entry) => {
      const file = join(entry.parentPath, entry.name);
      return [
        relative(root, file).split(sep).join("/"),
        entry.isFile() ? readFileSync(file) : null,
      ];
    }),
  );
}

describe("devtools check kebab-folders", () => {
  it("previews, applies and repeats a rename from the caller's directory", ({ onTestFinished }) => {
    const f = project();
    onTestFinished(f.cleanup);
    f.write("pnpm-workspace.yaml", "packages: [packages/*]\n");
    f.write("packages/demo/src/UserCard/IconSet/Badge.ts", "export {};");
    f.write(
      "packages/demo/src/node_modules/SkippedDir/index.ts",
      'import "../../UserCard/IconSet/Badge";',
    );
    f.write("packages/demo/index.ts", 'const badge = import("./src/UserCard/IconSet/Badge");\n');
    f.write("guide.md", "[Badge](./packages/demo/src/UserCard/IconSet/Badge.ts)");
    const cwd = join(f.root, "packages/demo");
    const before = snapshot(f.root);
    const preview = kebab(cwd, "src", "--dry-run");
    expect(preview.status, preview.stderr).toBe(0);
    expect(preview.stdout).toContain("Would rename 2 directories");
    expect(preview.stdout).toContain("Would update 2 files");
    expect(snapshot(f.root)).toEqual(before);

    const run = kebab(cwd, "--root", "src", "--search", "../..");
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout).toContain("Renaming 2 directories");
    expect(run.stdout).toContain("Updating 2 files");
    const expected = new Map(
      [...before].map(([file, contents]) => [
        file.replace("/UserCard", "/user-card").replace("/IconSet", "/icon-set"),
        contents,
      ]),
    );
    expected.set(
      "packages/demo/index.ts",
      Buffer.from('const badge = import("./src/user-card/icon-set/Badge");\n'),
    );
    expected.set(
      "guide.md",
      Buffer.from("[Badge](./packages/demo/src/user-card/icon-set/Badge.ts)"),
    );
    expect(snapshot(f.root)).toEqual(expected);

    const repeat = kebab(cwd, "src", "--dry-run");
    expect(repeat.status, repeat.stderr).toBe(0);
    expect(repeat.stdout).toContain("Would rename 0 directories");
    expect(repeat.stdout).toContain("Would update 0 files");
    expect(snapshot(f.root)).toEqual(expected);
  });

  it("preserves case-only rename behavior on the current filesystem", ({ onTestFinished }) => {
    const f = project();
    onTestFinished(f.cleanup);
    f.write("src/FAQ/index.ts", "export {};");
    const source = join(f.root, "src/FAQ");
    const destination = join(f.root, "src/faq");
    const before = snapshot(f.root);
    const preview = kebab(f.root, "src", "--dry-run");
    expect(snapshot(f.root)).toEqual(before);
    // Some case-insensitive filesystems keep the caller's spelling in realpath.
    if (existsSync(destination) && realpathSync(destination) !== realpathSync(source)) {
      expect(preview.status).toBe(1);
      const displayedPath = join(realpathSync(f.root), "src/faq");
      expect(preview.stderr).toContain(`Kebab-case collision: ${displayedPath} already exists`);
      return;
    }

    expect(preview.status, preview.stderr).toBe(0);
    expect(preview.stdout).toContain("Would rename 1 directories");
    const run = kebab(f.root, "src");
    expect(run.status, run.stderr).toBe(0);
    expect(readdirSync(join(f.root, "src"))).toEqual(["faq"]);
    expect(readFileSync(join(destination, "index.ts"), "utf8")).toBe("export {};");
  });

  it("fails before changing references if a destination is already occupied", ({
    onTestFinished,
  }) => {
    const f = project();
    onTestFinished(f.cleanup);
    f.write("src/UserCard/index.ts", "");
    f.write("src/user-card", "existing file");
    f.write("index.ts", 'import "./src/UserCard";');
    const before = snapshot(f.root);
    const result = kebab(f.root, "src");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Kebab-case collision");
    expect(snapshot(f.root)).toEqual(before);
  });
});
