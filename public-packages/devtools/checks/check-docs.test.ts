import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, unlinkSync } from "node:fs";
import { delimiter, join } from "node:path";

import { describe, expect, it } from "vitest";

import { project } from "../agents/skills/fixture.ts";
import { configFile } from "../shared/configs.ts";

describe("docs CLI", () => {
  it("passes literal Markdown paths without expanding the configured globs", ({
    onTestFinished,
  }) => {
    const f = project();
    onTestFinished(f.cleanup);
    f.write("package.json", "{}");
    const bin = f.write("pnpm", '#!/bin/sh\nprintf "%s\\n" "$@"\n');
    chmodSync(bin, 0o755);
    const file = "docs/guide [1].mdx";
    const result = spawnSync(
      process.execPath,
      [join(import.meta.dirname, "check-docs.ts"), "lint", "--fix", "--no-globs", file],
      {
        cwd: f.root,
        encoding: "utf8",
        env: { ...process.env, PATH: f.root + delimiter + process.env.PATH },
      },
    );
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split("\n")).toEqual([
      "exec",
      "markdownlint-cli2",
      "--config",
      configFile(".markdownlint-cli2.jsonc", f.root),
      "--fix",
      "--no-globs",
      `:${file}`,
    ]);
  });

  it("continues formatting tracked files after a failed batch and preserves the failure exit", ({
    onTestFinished,
  }) => {
    const f = project();
    onTestFinished(f.cleanup);
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
    const git = (...args: string[]) => execFileSync("git", args, { cwd: f.root, env });
    git("init", "--quiet");
    f.write("package.json", "{}");
    const first = "docs/000 first.md";
    const files = [
      first,
      ...Array.from({ length: 100 }, (_, index) => `docs/${String(index + 1).padStart(3, "0")}.md`),
    ];
    for (const file of files) f.write(file, "# Text\n");
    const removed = f.write("docs/removed.md", "# Removed\n");
    git("add", "docs");
    unlinkSync(removed);
    f.write("docs/untracked.md", "# Untracked\n");
    const bin = f.write(
      "pnpm",
      `#!/bin/sh
printf "%s\\n" "$@"
for arg in "$@"; do
  if [ "$arg" = "./${first}" ]; then exit 3; fi
done
exit 0
`,
    );
    chmodSync(bin, 0o755);
    const result = spawnSync(
      process.execPath,
      [join(import.meta.dirname, "check-docs.ts"), "format", "--write"],
      { cwd: f.root, encoding: "utf8", env: { ...env, PATH: f.root + delimiter + env.PATH } },
    );
    const flags = ["exec", "biome", "format", "--no-errors-on-unmatched", "--write"];
    expect(result.status, result.stderr).toBe(3);
    expect(result.stdout.trim().split("\n")).toEqual([
      ...flags,
      ...files.slice(0, 100).map((file) => `./${file}`),
      ...flags,
      "./docs/100.md",
    ]);
  });
});
