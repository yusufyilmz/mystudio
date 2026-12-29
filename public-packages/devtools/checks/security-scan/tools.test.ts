import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { project } from "../../agents/skills/fixture.ts";

function fixture() {
  const f = project();
  onTestFinished(f.cleanup);
  execFileSync("git", ["init", "-q"], { cwd: f.root });
  f.write(".gitignore", "node_modules/\ndist/\n");
  function tool(name: string, body: string) {
    const path = f.write(`node_modules/.bin/${name}`, `#!/bin/sh\nset -eu\n${body}\n`);
    chmodSync(path, 0o755);
  }
  function scan(...args: string[]) {
    const result = f.run("../../cli/index.ts", "check", "security-scan", "--json", ...args);
    return {
      ...JSON.parse(result.stdout),
      output: result.stdout + result.stderr,
      status: result.status,
    };
  }
  return { ...f, scan, tool };
}

describe("security tools in an installed client", () => {
  it("uses only the selected inputs and never exposes raw tool output", () => {
    const f = fixture();
    f.write("not-selected.ts", "safe");
    f.write("src/a file.ts", "safe");
    f.write(".github/workflows/test.yml", "permissions: read-all");
    f.write("package.json", '{"private":true}');
    f.write("pnpm-lock.yaml", "lockfileVersion: '9.0'");
    f.tool(
      "gitleaks",
      `
test -f "src/a file.ts" && test ! -f not-selected.ts || exit 3
echo '[{"RuleID":"generic-api-key","StartLine":1,"File":"src/a file.ts","Secret":"hidden-detail"}]'
exit 10`,
    );
    f.tool(
      "biome",
      `
test -f "src/a file.ts" && test ! -f not-selected.ts || exit 3
echo '{"summary":{"unchanged":1},"diagnostics":[{"category":"lint/security/noGlobalEval","severity":"error","message":"hidden-detail","location":{"path":"src/a file.ts","start":{"line":2}}}]}'
exit 1`,
    );
    f.tool(
      "zizmor",
      `
test "$1" = "--offline"
echo '{"runs":[{"results":[{"ruleId":"zizmor/test","level":"warning","locations":[{"physicalLocation":{"artifactLocation":{"uri":".github/workflows/test.yml"},"region":{"startLine":3,"snippet":{"text":"hidden-detail"}}}}]}]}]}'`,
    );
    f.tool(
      "osv-scanner",
      `
case "$*" in *--offline*"./pnpm-lock.yaml") ;; *) exit 3 ;; esac
echo '{"results":[{"packages":[{"vulnerabilities":[{"id":"LOCAL-TEST","summary":"hidden-detail"}]}]}]}'
exit 1`,
    );
    const args = ["--extended", "--scope", "src", ".github", "pnpm-lock.yaml"];
    const local = f.scan(...args);
    expect(local.tools.map((tool: { name: string }) => tool.name)).toEqual([
      "gitleaks",
      "biome",
      "zizmor",
      "npm pack",
    ]);
    expect(local.tools[3].status).toBe("no-inputs");
    const report = f.scan(...args, "--osv-offline");
    expect(report.output).not.toContain("hidden-detail");
    expect(report.status).toBe(1);
    expect(report.exitCode).toBe(1);
    expect(report.findings).toMatchObject([
      { file: "src/a file.ts", line: 1, rule: "gitleaks/generic-api-key" },
      { file: "src/a file.ts", line: 2, rule: "biome/noGlobalEval" },
      { file: ".github/workflows/test.yml", line: 3, rule: "zizmor/test", severity: "warning" },
      { file: "pnpm-lock.yaml", rule: "osv/LOCAL-TEST" },
    ]);
  });

  it("keeps informational Biome notices visible without failing strict scans", () => {
    const f = fixture();
    f.write("index.ts", "safe");
    f.tool(
      "biome",
      `echo '{"summary":{"unchanged":1},"diagnostics":[{"category":"lint/security/noSecrets","severity":"info","location":{"path":"index.ts","start":{"line":1}}}]}'`,
    );
    const report = f.scan("--biome", "--strict");
    expect(report.status).toBe(0);
    expect(report.tools).toMatchObject([{ name: "biome", status: "info" }]);
    expect(report.findings).toMatchObject([{ rule: "biome/noSecrets", severity: "info" }]);
  });

  it("fails closed on broken tools and preserves findings from the other checks", () => {
    const f = fixture();
    f.write("src/app.ts", "safe");
    f.write("action.yml", "name: Test");
    f.write("yarn.lock", "test");
    f.write(".npmrc", "strict-ssl=false");
    f.tool("gitleaks", "echo raw-tool-error >&2; exit 1");
    f.tool("biome", 'echo \'{"diagnostics":[],"summary":{"unchanged":0}}\'');
    f.tool("zizmor", "echo hidden-detail");
    f.tool("osv-scanner", "echo '{\"results\":[]}'; exit 127");
    const report = f.scan("--extended", "--osv");
    expect(report.output).not.toMatch(/hidden-detail|raw-tool-error/);
    expect(report.status).toBe(2);
    expect(report.exitCode).toBe(2);
    expect(report.problems).toHaveLength(4);
    expect(report.findings).toMatchObject([{ rule: "npm-tls" }]);
  });

  it("checks packed build output from the owning package without running lifecycle scripts", () => {
    const f = fixture();
    f.write(
      "package.json",
      JSON.stringify({
        files: ["dist"],
        name: "local-fixture",
        scripts: { prepack: "touch ran", prepare: "touch ran" },
        version: "1.0.0",
      }),
    );
    f.write("src/index.ts", "safe");
    f.write("dist/.env.production", "placeholder");
    f.write("dist/key.js", `npm_${"x".repeat(36)}`);
    const report = f.scan("--scope", "src", "--pack");
    expect(report.problems).toEqual([]);
    expect(report.exitCode).toBe(1);
    expect(report.findings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ file: "dist/.env.production", rule: "pack/sensitive-file" }),
        expect.objectContaining({ file: "dist/key.js", rule: "pack/possible-secret" }),
      ]),
    );
    expect(existsSync(join(f.root, "ran"))).toBe(false);
    expect(readdirSync(f.root).some((name) => name.endsWith(".tgz"))).toBe(false);
  });

  it("applies host policies to binary paths, dependency lists and publishable manifests", () => {
    const f = fixture();
    f.write(
      "repo-cli.json",
      JSON.stringify({
        security: {
          allowedPublishRegistries: ["https://registry.npmjs.org/"],
          forbiddenDependencies: ["blocked"],
          forbiddenFiles: ["**/*.p12"],
        },
      }),
    );
    f.write("config/test.p12", "\0");
    f.write(
      "app/package.json",
      JSON.stringify({ devDependencies: { blocked: "1.0.0" }, private: true }),
    );
    f.write("lib/package.json", JSON.stringify({ files: ["dist"] }));
    const report = f.scan();
    expect(report.exitCode).toBe(1);
    expect(report.findings).toMatchObject([
      { rule: "forbidden-dependency" },
      { rule: "forbidden-file" },
      { rule: "publish-registry-policy" },
    ]);
    f.write("repo-cli.json", '{"security":{"unknown":true}}');
    expect(f.scan().exitCode).toBe(2);
  });
});
