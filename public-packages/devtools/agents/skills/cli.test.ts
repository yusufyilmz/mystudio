import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { skillFixture } from "./management.fixtures.ts";

function fixtureCli() {
  const fixture = skillFixture();
  onTestFinished(fixture.cleanup);
  const { ws } = fixture;
  const cli = (...args: string[]) =>
    spawnSync(process.execPath, [join(import.meta.dirname, "cli.ts"), ...args], {
      cwd: ws.root,
      encoding: "utf8",
      env: {
        ...process.env,
        CLAUDE_CONFIG_DIR: ws.claude,
        CODEX_HOME: ws.codex,
        HOME: ws.home,
        USERPROFILE: ws.home,
        XDG_CONFIG_HOME: join(ws.home, ".config"),
      },
    });
  return { ...fixture, cli };
}

describe("skills management CLI", () => {
  it("writes just JSON for scoped and filtered list requests", () => {
    const { cli, write } = fixtureCli();
    const path = write(".agents/skills/sample/SKILL.md", "# sample");
    write("repo/.agents/skills/other/SKILL.md", "# other");
    write(".agents/skills/sample-off/SKILL.md.devtools-disabled", "# sample-off");
    const result = cli("list", "--global", "--json", "--filter", "enabled", "--search", "sample");
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toMatchObject([
      { enabled: true, name: "sample", path, scope: "User" },
    ]);
  });

  it("previews and executes exact batches and rejects conflicting scope flags", () => {
    const { cli, write } = fixtureCli();
    const alpha = write("repo/.agents/skills/alpha/SKILL.md", "# alpha");
    const beta = write("repo/.agents/skills/beta/SKILL.md", "# beta");
    expect(cli("disable", "alpha", "beta", "--dry-run", "--project").status).toBe(0);
    expect(cli("disable", "alpha", "--project", "--global").status).toBe(1);
    expect(existsSync(alpha)).toBe(true);
    expect(cli("disable", "alpha", "beta", "--project").status).toBe(0);
    expect(existsSync(alpha)).toBe(false);
    expect(existsSync(beta)).toBe(false);
    expect(cli("enable", "alpha", "beta", "--scope", "project").status).toBe(0);
    expect(existsSync(alpha)).toBe(true);
    expect(existsSync(beta)).toBe(true);
  });
  it("previews removal and requires confirmation in noninteractive mode", () => {
    const { cli, write } = fixtureCli();
    const file = write("repo/.agents/skills/sample/SKILL.md", "# sample");
    expect(cli("delete", "sample", "--dry-run").stdout).toContain("preview · remove sample");
    const result = cli("remove", "sample");
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/confirmation|--yes/i);
    expect(existsSync(file)).toBe(true);
  });

  it("applies a legacy toggle plan and rejects stale or incompatible requests", () => {
    const { cli, write } = fixtureCli();
    const file = write("repo/.agents/skills/sample/SKILL.md", "# sample");
    const plan = write(
      "repo/plan.json",
      JSON.stringify({
        skills: [{ action: "disable", name: "sample", path: file }],
        summary: { total: 1 },
      }),
    );
    expect(cli("apply", plan, "--dry-run", "--yes").status).toBe(1);
    expect(cli("apply", plan, "--dry-run").stdout).toContain("preview · disable sample");
    expect(existsSync(file)).toBe(true);
    expect(cli("apply", plan).status).toBe(0);
    expect(cli("apply", plan).stdout).toContain("unchanged · disable sample");
    const stale = write("repo/stale.json", '{"skills":[{"name":"unavailable","action":"delete"}]}');
    expect(cli("apply", stale, "--yes").status).toBe(1);
  });

  it("routes external install explicitly and keeps shared-only switches separate", () => {
    const { cli } = fixtureCli();
    expect(cli("find", "--help").status).toBe(0);
    expect(
      cli("install", "--source", "owner/repo", "--update", "--skill", "example").stderr,
    ).toMatch(/shared|combine/i);
    expect(cli("install", "--source", "owner/repo", "--dry-run").stderr).toMatch(/exact|names/i);
    expect(cli("install", "--skill", "example").stderr).toMatch(/source/i);
  });
  it("resolves Folder scopes and relative cwd from the caller of the public binary", () => {
    const { ws, write } = fixtureCli();
    write("repo/app/.agents/skills/nested/SKILL.md", "# nested");
    const result = spawnSync(
      process.execPath,
      [
        join(import.meta.dirname, "../../cli/index.ts"),
        "skills",
        "list",
        "--cwd",
        ".",
        "--scope",
        "folder",
        "--json",
      ],
      {
        cwd: ws.cwd,
        encoding: "utf8",
        env: {
          ...process.env,
          CLAUDE_CONFIG_DIR: ws.claude,
          CODEX_HOME: ws.codex,
          HOME: ws.home,
          USERPROFILE: ws.home,
        },
      },
    );
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toMatchObject([{ name: "nested", scope: "Folder" }]);
  });
});
