import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, symlinkSync, truncateSync } from "node:fs";
import { delimiter, join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { project } from "../agents/skills/fixture.ts";

function fixture() {
  const f = project();
  onTestFinished(f.cleanup);
  const git = (...args: string[]) => execFileSync("git", args, { cwd: f.root, encoding: "utf8" });
  git("init", "-q");
  const commit = () => {
    git("add", ".");
    git(
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.com",
      "-c",
      "commit.gpgsign=false",
      "commit",
      "-qm",
      "snapshot",
    );
  };
  const run = (...args: string[]) => f.run("../../cli/index.ts", "check", "security-scan", ...args);
  return { ...f, commit, git, run };
}

const token = `npm_${"x".repeat(36)}`;

describe("security scan", () => {
  it("reports lines without echoing credentials, scripts or ignored files", () => {
    const f = fixture();
    f.write(".gitignore", "ignored/\n");
    f.write("ignored/data", token);
    f.write("docs/a file.md", `Example\n${token}`);
    f.write(
      ".npmrc",
      [
        ["//registry.npmjs.org/:_authToken=$", "{NPM_TOKEN}"].join(""),
        "_auth=private-value",
        "strict-ssl=false",
      ].join("\n"),
    );
    f.write(
      ".github/workflows/ci.yml",
      "permissions: write-all\njobs:\n  test:\n    permissions: 'write-all'",
    );
    f.write(
      "lib/package.json",
      JSON.stringify({
        files: ["dist"],
        publishConfig: { registry: "http://example.test" },
        scripts: { postinstall: "private-script" },
      }),
    );
    const result = f.run("--json");
    expect(result.status).toBe(1);
    expect(result.stderr).toBe("");
    expect(JSON.parse(result.stdout)).toMatchObject({
      audit: null,
      checked: 5,
      exitCode: 1,
      findings: [
        { line: 1, rule: "workflow-write-all" },
        { line: 4, rule: "workflow-write-all" },
        { line: 2, rule: "npm-credential" },
        { line: 3, rule: "npm-tls" },
        { file: "docs/a file.md", line: 2, rule: "possible-secret" },
        { rule: "install-script", severity: "warning" },
        { rule: "publish-registry" },
      ],
    });
    const native = f.run("--format=json");
    expect(native.status).toBe(1);
    expect(JSON.parse(native.stdout)).toEqual(JSON.parse(result.stdout));
    const ai = f.run("--format=ai");
    expect(ai.status).toBe(1);
    expect(ai.stdout).toContain("docs/a file.md:2 error [possible-secret]");
    expect(ai.stdout).not.toContain(token);
    const text = f.run();
    expect(text.stdout).toContain("docs/a file.md:2");
    expect(text.stdout + text.stderr + result.stdout + result.stderr).not.toMatch(
      new RegExp([token, "private-value", "private-script", "ignored/data", f.root].join("|")),
    );
  });

  it("intersects literal scopes with branch, staged, unstaged and untracked changes", () => {
    const f = fixture();
    f.write("pkg/unchanged", token);
    f.write("pkg/staged", "safe");
    f.write("pkg/edited", "safe");
    f.write("pkg/deleted", token);
    f.commit();
    f.write("pkg/committed", token);
    f.commit();
    f.git("rm", "-q", "pkg/deleted");
    f.write("pkg/staged", token);
    f.git("add", "pkg/staged");
    f.write("pkg/edited", token);
    f.write("pkg/a new", token);
    f.write("pkg-other/data", token);
    f.write("[file]", token);
    const result = f.run("--scope", "pkg", "[file]", "--affected", "--base", "HEAD~1", "--json");
    expect(result.status).toBe(1);
    expect(JSON.parse(result.stdout).findings.map((item: { file: string }) => item.file)).toEqual([
      "[file]",
      "pkg/a new",
      "pkg/committed",
      "pkg/edited",
      "pkg/staged",
    ]);
    const head = f.run("--scope", "pkg/committed", "--affected", "--json");
    expect(JSON.parse(head.stdout)).toMatchObject({ checked: 0, exitCode: 0 });
  });

  it("requires explicit registry opt-in and reports audit findings separately from failures", () => {
    const f = fixture();
    f.write("package.json", '{"private":true,"packageManager":"npm@11.0.0"}');
    chmodSync(f.write("npm", '#!/bin/sh\necho "$REPORT"\necho private-error >&2\nexit 1\n'), 0o755);
    const run = (report: string, ...args: string[]) =>
      spawnSync(
        process.execPath,
        [
          join(import.meta.dirname, "check-security-scan.ts"),
          "--json",
          "--scope",
          "package.json",
          ...args,
        ],
        {
          cwd: f.root,
          encoding: "utf8",
          env: { ...process.env, PATH: f.root + delimiter + process.env.PATH, REPORT: report },
        },
      );
    const counts = { critical: 1, high: 0 };
    const payload = JSON.stringify({ detail: token, metadata: { vulnerabilities: counts } });
    expect(run(payload).status).toBe(0);
    const audited = run(payload, "--audit");
    expect(audited.status).toBe(1);
    expect(JSON.parse(audited.stdout).audit).toEqual(counts);
    expect(audited.stdout + audited.stderr).not.toContain(token);
    const failed = run("bad response", "--audit");
    expect(failed.status).toBe(2);
    expect(failed.stdout + failed.stderr).not.toMatch(/private-error|bad response/);
  });

  it("keeps warnings advisory unless strict and ignores private package scripts", () => {
    const f = fixture();
    f.write(
      "app/package.json",
      JSON.stringify({ private: true, scripts: { postinstall: "example" } }),
    );
    f.write("lib/package.json", "{}");
    f.write(".env.local", "VALUE=");
    const result = f.run("--json");
    expect(result.status).toBe(0);
    expect(JSON.parse(result.stdout).findings).toMatchObject([
      { rule: "env-file" },
      { rule: "publish-files" },
    ]);
    expect(f.run("--strict").status).toBe(1);
  });

  it("fails closed on invalid scopes, refs, large files and parse errors, without following links", () => {
    const f = fixture();
    const outside = project();
    onTestFinished(outside.cleanup);
    symlinkSync(outside.write("key", token), join(f.root, "link"));
    f.write("sub/package.json", '{"secret":"do-not-echo"');
    truncateSync(f.write("large", ""), 6 * 1024 * 1024);
    f.write("binary", `\0${token}`);
    const result = f.run("--json");
    expect(result.status).toBe(2);
    expect(JSON.parse(result.stdout)).toMatchObject({ exitCode: 2, findings: [], skipped: 2 });
    expect(JSON.parse(result.stdout).problems).toHaveLength(2);
    expect(result.stdout + result.stderr).not.toContain("do-not-echo");
    for (const args of [
      ["--base", "missing"],
      ["--scope", ".."],
      ["--scope", "link"],
      ["--scope", "missing"],
    ]) {
      expect(f.run(...args).status).toBe(2);
    }
  });

  it("defaults an absent policy and rejects an explicitly invalid policy", () => {
    const f = fixture();
    f.write("README.md", "Example repository documentation.");
    expect(f.run("--json").status).toBe(0);
    f.write("repo-cli.json", JSON.stringify({ security: null }));
    const invalid = f.run("--json");
    expect(invalid.status).toBe(2);
    expect(invalid.stderr).toBe("");
    expect(JSON.parse(invalid.stdout)).toMatchObject({
      checked: 0,
      exitCode: 2,
      problems: ["Invalid security policy in repo-cli.json."],
    });
  });
});
