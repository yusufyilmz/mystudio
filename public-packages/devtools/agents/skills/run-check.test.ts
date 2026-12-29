import { readFileSync } from "node:fs";

import { describe, expect, it, onTestFinished, vi } from "vitest";

import { changedPaths } from "../../repository/pr/affected.ts";
import { repoRoot } from "../../shared/repository/repository.ts";
import { project } from "./fixture.ts";
import { checkSkills } from "./run-check.ts";

const affected = vi.hoisted(() => ({ root: "" }));
vi.mock(import("../../shared/repository/repository.ts"), async (load) => ({
  ...(await load()),
  get repoRoot() {
    return affected.root;
  },
}));
vi.mock(import("../../repository/pr/affected.ts"), async (load) => ({
  ...(await load()),
  changedPaths: vi.fn(),
}));
vi.mock(import("./markdown-tools.ts"), async (load) => ({
  ...(await load()),
  checkMarkdown: vi.fn(async () => []),
}));

function fixture() {
  const f = project();
  onTestFinished(f.cleanup);
  affected.root = f.root;
  const info = vi.spyOn(console, "info").mockImplementation(() => {});
  const stdout = vi.spyOn(console, "log").mockImplementation(() => {});
  const stderr = vi.spyOn(console, "error").mockImplementation(() => {});
  onTestFinished(() => {
    info.mockRestore();
    stdout.mockRestore();
    stderr.mockRestore();
  });
  return { ...f, info, stderr, stdout };
}

describe("skills check execution", () => {
  it("skips an affected selection without skill or document changes", async () => {
    const f = fixture();
    f.entry("example", "[broken](missing.md)");
    expect(repoRoot).toBe(f.root);
    vi.mocked(changedPaths).mockReturnValueOnce(["unrelated.ts"]);

    expect(await checkSkills({ affected: true, base: "origin/main" })).toBe(0);
    expect(changedPaths).toHaveBeenLastCalledWith("origin/main");
    expect(f.info).toHaveBeenCalledExactlyOnceWith("No skill or doc changes");
    expect(f.stderr).not.toHaveBeenCalled();
  });

  it("checks all skills and documents if ownership cannot be narrowed", async () => {
    const f = fixture();
    f.entry("example", "[broken](missing.md)");
    f.write("README.md", "[also broken](missing.md)");
    expect(repoRoot).toBe(f.root);
    vi.mocked(changedPaths).mockReturnValueOnce(["repo-cli.json"]);

    expect(await checkSkills({ affected: true })).toBe(1);
    expect(f.stderr).toHaveBeenCalledWith(
      expect.stringContaining(".agents/skills/example/SKILL.md:"),
    );
    expect(f.stderr).toHaveBeenCalledWith(expect.stringContaining("README.md:"));
  });

  it("returns failure for warnings in strict mode only", async () => {
    const f = fixture();
    f.entry("example", "example ".repeat(5100));

    expect(await checkSkills({ root: f.root })).toBe(0);
    expect(await checkSkills({ root: f.root, strict: true })).toBe(1);
    expect(f.stderr).toHaveBeenCalledWith(expect.stringContaining("[warning bytes]"));
  });

  it("reports a repair preview without writing the skill", async () => {
    const f = fixture();
    const file = f.entry("example", "# Example\n", "name:   example\ndescription: Check things.");
    const before = readFileSync(file);

    expect(await checkSkills({ dryRun: true, fix: true, root: f.root })).toBe(0);
    expect(f.stdout).toHaveBeenCalledExactlyOnceWith(
      "Would format .agents/skills/example/SKILL.md (YAML frontmatter)",
    );
    expect(readFileSync(file)).toEqual(before);
  });
});
