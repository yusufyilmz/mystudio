import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, readFileSync, symlinkSync } from "node:fs";
import { delimiter, join } from "node:path";
import { pathToFileURL } from "node:url";

import { describe, expect, it } from "vitest";

import { project } from "../agents/skills/fixture.ts";

function client(extraEnv: NodeJS.ProcessEnv = {}) {
  const f = project();
  f.write("package.json", JSON.stringify({ name: "sample-client", private: true }));
  f.write("README.md", "# Client\n\nIndependent application.\n");
  function run(...args: string[]) {
    return spawnSync(process.execPath, [join(import.meta.dirname, "index.ts"), ...args], {
      cwd: f.root,
      encoding: "utf8",
      env: { ...process.env, PATH: f.root + delimiter + process.env.PATH, ...extraEnv },
      maxBuffer: 4 * 1024 * 1024,
      timeout: 20000,
    });
  }
  return { ...f, run };
}

describe("standalone client", () => {
  it("lists Figma doctor and returns one native report from a consumer", ({ onTestFinished }) => {
    const f = client({ FIGMA_ACCESS_TOKEN: "" });
    onTestFinished(f.cleanup);
    expect(f.run("figma", "--help").stdout).toContain("doctor");
    const result = f.run("--json", "figma", "doctor");
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toMatchObject({
      command: "doctor",
      schemaVersion: 1,
      status: "ok",
      summary: { credential: "unavailable" },
    });
  });

  it("requires a named Figma scope before reading a whole file", ({ onTestFinished }) => {
    const f = client({ FIGMA_ACCESS_TOKEN: "" });
    onTestFinished(f.cleanup);
    for (const verb of ["snapshot", "inspect", "audit", "clean"]) {
      const result = f.run("--json", "figma", verb, "--file", "FictionalLibrary");
      expect(result.status, result.stderr).toBe(2);
      expect(JSON.parse(result.stdout).warnings[0]).toContain("explicit Figma roots");
    }
  });

  it("loads the client's catalog renderer only for registry markers", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    f.write("repo-cli.json", JSON.stringify({ catalogRenderer: "tools/renderer.mjs" }));
    expect(f.run("generate", "catalog").status).toBe(0);
    f.write(
      "CATALOG.md",
      "# Client\n\n<!-- BEGIN:registry:widgets -->\n<!-- END:registry:widgets -->\n",
    );
    f.write(
      "tools/renderer.mjs",
      `export default (text, data, owner) =>
      text.replace("<!-- registry:widgets -->", owner + " has " + data.count + " widgets");`,
    );
    f.write("registry.json", '{"count":5}');
    const result = f.run("generate", "catalog");
    expect(result.status, result.stderr).toBe(0);
    expect(readFileSync(join(f.root, "CATALOG.md"), "utf8")).toContain(
      "sample-client has 5 widgets",
    );
    expect(f.run("check", "catalogs").status).toBe(0);
  });

  it("never executes a renderer chosen by a separate --root snapshot", ({ onTestFinished }) => {
    const caller = client();
    const snapshot = client();
    onTestFinished(caller.cleanup);
    onTestFinished(snapshot.cleanup);
    snapshot.write("repo-cli.json", JSON.stringify({ catalogRenderer: "untrusted.mjs" }));
    snapshot.write(
      "CATALOG.md",
      "# Snapshot\n\n<!-- BEGIN:registry:widgets -->\n<!-- END:registry:widgets -->\n",
    );
    snapshot.write("untrusted.mjs", 'throw new Error("unexpected execution");');
    const result = caller.run("generate", "catalog", "--root", snapshot.root);
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("Configure catalogRenderer");
  });

  it("searches documentation even without package exports or a workspace", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    const result = f.run("lookup", "Independent");
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout).results[0].artifact).toBe("README.md");
  });

  it("checks a conditional root export as one entry", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    f.write(
      "package.json",
      JSON.stringify({ exports: { default: "./mod.js", import: "./mod.js" }, name: "sample" }),
    );
    f.write("mod.js", "export const example = 1;");
    expect(f.run("check", "exports").status).toBe(0);
    f.write("package.json", JSON.stringify({ exports: { import: "./absent.js" }, name: "sample" }));
    expect(f.run("check", "exports").status).toBe(1);
  });

  it("runs host scripts with npm, preserving arguments and the exit code", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    f.write(
      "package.json",
      JSON.stringify({
        packageManager: "npm@11.0.0",
        scripts: { "check:unit": "test-command", test: "test-command" },
      }),
    );
    chmodSync(f.write("npm", '#!/bin/sh\nprintf "%s\\n" "$@"\nexit 17\n'), 0o755);
    chmodSync(f.write("pnpm", "#!/bin/sh\nexit 23\n"), 0o755);
    for (const [args, script] of [
      [["check", "scripts", "unit"], "check:unit"],
      [["check", "unit"], "test"],
    ] as const) {
      const result = f.run(...args, "--filter", "two words");
      expect(result.status, result.stderr).toBe(17);
      expect(result.stdout.trim().split("\n")).toEqual([
        "run",
        script,
        "--",
        "--filter",
        "two words",
      ]);
    }
  });

  it("streams text command output as JSON or clean AI text, retaining stderr and status", ({
    onTestFinished,
  }) => {
    const f = client();
    onTestFinished(f.cleanup);
    chmodSync(
      f.write(
        "pnpm",
        '#!/bin/sh\nprintf "\\033[31mfailed\\033[0m\\n%s\\n" "$*"\nprintf "diagnostic\\n" >&2\nexit 17\n',
      ),
      0o755,
    );
    const json = f.run("--json", "check", "unit");
    expect(json.status, json.stderr).toBe(17);
    expect(json.stderr).toBe("diagnostic\n");
    expect(JSON.parse(json.stdout)).toEqual({ exitCode: 17, output: ["failed", "run test"] });
    const ai = f.run("check", "--ai", "unit");
    expect(ai.status, ai.stderr).toBe(17);
    expect(ai.stdout).toBe("failed\nrun test\n");
    expect(ai.stderr).toBe("diagnostic\n");
  });

  it("forwards child options after the literal boundary and selects bare lint format once", ({
    onTestFinished,
  }) => {
    const f = client();
    onTestFinished(f.cleanup);
    chmodSync(f.write("pnpm", '#!/bin/sh\nprintf "%s\\n" "$*"\n'), 0o755);
    expect(
      JSON.parse(f.run("check", "unit", "--format=json", "--", "--format", "other").stdout),
    ).toEqual({ exitCode: 0, output: ["run test --format other"] });
    for (const [args, expected] of [
      [["--format", "--json"], "exec biome format ."],
      [["--format", "src/sample.ts", "--format=json"], "exec biome format . src/sample.ts"],
      [["--format", "--format=json", "--", "json"], "exec biome format . json"],
    ] as const) {
      const result = f.run("check", "lint", ...args);
      expect(result.status, result.stderr).toBe(0);
      expect(JSON.parse(result.stdout)).toEqual({ exitCode: 0, output: [expected] });
    }
  });

  it("completes large Unicode output, blank lines, and the final line without a newline", ({
    onTestFinished,
  }) => {
    const f = client();
    onTestFinished(f.cleanup);
    const long = "x".repeat(1024 * 1024 + 30);
    const output = f.write("output.txt", `ilk satır 🌿\r\n\n${long}\nlast "\\`);
    chmodSync(f.write("pnpm", `#!/bin/sh\ncat "${output}"\n`), 0o755);
    const result = f.run("check", "unit", "--format=json", "--pretty");
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.slice(0, 20)).toContain('\n  "output": [');
    expect(JSON.parse(result.stdout)).toEqual({
      exitCode: 0,
      output: ["ilk satır 🌿", "", long, 'last "\\'],
    });
  });

  it("completes a document for empty output, stderr-only failures and invalid child options", ({
    onTestFinished,
  }) => {
    const f = client();
    onTestFinished(f.cleanup);
    chmodSync(f.write("pnpm", "#!/bin/sh\nexit 0\n"), 0o755);
    expect(JSON.parse(f.run("check", "unit", "--format=json").stdout)).toEqual({
      exitCode: 0,
      output: [],
    });
    chmodSync(f.write("pnpm", '#!/bin/sh\nprintf "diagnostic\\n" >&2\nexit 17\n'), 0o755);
    const stderrOnly = f.run("check", "unit", "--format=json");
    expect(stderrOnly.stderr).toBe("diagnostic\n");
    expect(JSON.parse(stderrOnly.stdout)).toEqual({ exitCode: 17, output: [] });
    const invalid = f.run("check", "verify", "--format=json", "--no-such-option");
    expect(invalid.status).toBe(1);
    expect(invalid.stderr).toContain("unknown option");
    expect(JSON.parse(invalid.stdout)).toEqual({ exitCode: 1, output: [] });
  });

  it("preserves a child signal as a nonzero result and keeps configuration out of tool env", ({
    onTestFinished,
  }) => {
    const f = client();
    onTestFinished(f.cleanup);
    chmodSync(
      f.write(
        "pnpm",
        '#!/bin/sh\ntest -z "$MYSTUDIO_DEVTOOLS_CHILD_OUTPUT" || exit 29\nprintf "stopping\\n"\nkill -TERM "$PPID"\n',
      ),
      0o755,
    );
    const result = f.run("check", "unit", "--format=json");
    expect(result.status).toBe(143);
    expect(JSON.parse(result.stdout)).toEqual({ exitCode: 143, output: ["stopping"] });
  });

  it("preserves lookup payloads, accounting and no-match status in all formats", ({
    onTestFinished,
  }) => {
    const f = client({ FORCE_COLOR: "1", NO_COLOR: undefined, TERM: "xterm" });
    onTestFinished(f.cleanup);
    const original = JSON.parse(f.run("lookup", "Independent").stdout);
    for (const flags of [
      ["--format", "json", "--pretty", "--no-color"],
      ["--format=json", "--no-pretty"],
      ["--ai", "--pretty", "--color"],
    ]) {
      const result = f.run("lookup", "Independent", ...flags);
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout).not.toContain("\x1b[");
      expect(JSON.parse(result.stdout)).toEqual(original);
      expect(result.stdout.startsWith("{\n")).toBe(flags[0] === "--format");
    }
    const absent = f.run("lookup", "Unfindable", "--format=json");
    expect(absent.status).toBe(3);
    expect(JSON.parse(absent.stdout).status).toBe("no_match");
    expect(absent.stderr).toContain("No match");
  });

  it("preserves failing convention arrays and renders concise findings", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    f.write("repo-cli.json", JSON.stringify({ sourceFolders: { src: [] } }));
    f.write("src/Bad_Name.ts", "export const example = 1;");
    const legacy = f.run("check", "conventions", "--path", ".", "--json");
    const result = f.run("check", "--format=json", "conventions", "--path", ".");
    expect(result.status).toBe(1);
    expect(legacy.status).toBe(1);
    expect(JSON.parse(result.stdout)).toEqual(JSON.parse(legacy.stdout));
    expect(f.run("check", "conventions", "--json", "--format=ai").stderr).toMatch(/conflict/i);
    const ai = f.run("check", "conventions", "--ai", "--errors");
    expect(ai.status).toBe(1);
    expect(ai.stdout).toMatch(
      /^src\/Bad_Name.ts error \[file-naming\] Use kebab-case for modules\n1 error, 0 warnings, 0 info\n$/,
    );
    expect(ai.stderr).toBe("");
  });

  it("keeps skill reports and the list alias native, including empty selections", ({
    onTestFinished,
  }) => {
    const f = client();
    onTestFinished(f.cleanup);
    const git = (...args: string[]) => execFileSync("git", args, { cwd: f.root });
    git("init", "-q");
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
      "fixture",
    );
    const empty = f.run("check", "skills", "--affected", "--base", "HEAD", "--format=json");
    expect(empty.status, empty.stderr).toBe(0);
    expect(JSON.parse(empty.stdout)).toMatchObject({ findings: [], scope: "changed" });
    f.entry();
    const flags = ["--project", "--search", "example"];
    const legacy = f.run("skills", "list", ...flags, "--json");
    const inventory = f.run("skills", "ls", ...flags, "--format=ai");
    expect(inventory.status, inventory.stderr).toBe(0);
    expect(JSON.parse(inventory.stdout)).toEqual(JSON.parse(legacy.stdout));
    const fix = f.run("check", "skills", "--fix", "--dry-run", "--format=json");
    expect(JSON.parse(fix.stdout)).toMatchObject({
      exitCode: fix.status,
      output: expect.any(Array),
    });
    expect(f.run("check", "skills", "--fix", "--json").status).toBe(1);
  });

  it("never starts dashboards in machine modes and rejects explicit web options", ({
    onTestFinished,
  }) => {
    const extraEnv: NodeJS.ProcessEnv = {};
    const f = client(extraEnv);
    onTestFinished(f.cleanup);
    f.write("AGENTS.md", "# Client guidance");
    const guard = pathToFileURL(
      f.write(
        "guard.mjs",
        'import { Server } from "node:net"; Server.prototype.listen = () => { throw new Error("unexpected server start"); };',
      ),
    ).href;
    Object.assign(extraEnv, {
      CLAUDE_CONFIG_DIR: join(f.root, ".claude"),
      CODEX_HOME: join(f.root, ".codex"),
      HOME: f.root,
      NODE_OPTIONS: `--import=${guard}`,
    });
    const agents = f.run("agents", "--json");
    expect(agents.status, agents.stderr).toBe(0);
    expect(JSON.parse(agents.stdout)).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: "Client guidance" })]),
    );
    const skills = f.run("skills", "--format=ai");
    expect(skills.status, skills.stderr).toBe(0);
    expect(Array.isArray(JSON.parse(skills.stdout))).toBe(true);
    const usage = f.run("ai-report", "--format=ai");
    expect(usage.status, usage.stderr).toBe(0);
    expect(JSON.parse(usage.stdout)).toMatchObject({ sessions: 0 });
    for (const [command, flag] of [
      ["agents", "--web"],
      ["skills", "--no-open"],
      ["ai-report", "--web"],
    ]) {
      const rejected = f.run(command!, "--format=json", flag!);
      expect(rejected.status).toBe(1);
      expect(rejected.stderr).toContain("Choose either web or terminal options");
      expect(rejected.stdout).toBe("");
    }
  });

  it("keeps Figma passthrough options separate from the diff JSON flag", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    chmodSync(f.write("pnpm", '#!/bin/sh\nprintf "%s\\n" "$@"\n'), 0o755);
    const result = f.run("figma", "--format=json", "parse");
    expect(result.status, result.stderr).toBe(0);
    const { output, exitCode } = JSON.parse(result.stdout);
    expect(output.slice(0, 4)).toEqual(["exec", "figma", "connect", "parse"]);
    expect(output).not.toContain("--json");
    expect(exitCode).toBe(0);
    const literal = f.run("figma", "--format=json", "parse", "--", "--format", "other");
    expect(literal.status, literal.stderr).toBe(0);
    expect(JSON.parse(literal.stdout).output.slice(-3)).toEqual(["--", "--format", "other"]);
  });

  it("keeps Storybook AI output free of decorative banners and badges", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    f.write("stories/widget.stories.ts", 'export default { title: "Old" };');
    const args = ["storybook", "rewrite-titles", "--cwd", f.root, "--dry-run"];
    const ai = f.run(...args, "--format=ai");
    expect(ai.status, ai.stderr).toBe(0);
    expect(ai.stdout).toContain("Would update 1 file(s) total.");
    expect(ai.stdout).not.toMatch(/[✅📊💡🏷]|={5}|Rewriting titles/u);
    expect(f.run(...args).stdout).toContain("📊");
  });

  it("uses the npm lockfile for dependency checks without invoking pnpm", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    f.write("package-lock.json", "{}");
    chmodSync(f.write("npm", '#!/bin/sh\necho "$@"\n'), 0o755);
    chmodSync(f.write("pnpm", "#!/bin/sh\nexit 23\n"), 0o755);
    expect(f.run("check", "security", "--prod").stdout.trim()).toBe(
      "audit --omit=dev --audit-level high",
    );
    expect(f.run("check", "outdated").stdout.trim()).toBe("outdated --omit=dev --omit=optional");
  });

  it("requires the client to select a package for UI catalogs", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    const result = f.run("generate", "catalog", "--ui");
    expect(result.status).toBe(2);
    expect(result.stderr).toContain("uiPackage");
    expect(existsSync(join(f.root, "CATALOG.md"))).toBe(false);
  });

  it("uses locally installed checks and source paths in an npm app", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    f.write("package-lock.json", "{}");
    f.write("src/index.ts", 'import "./missing.css";');
    f.write("repo-cli.json", JSON.stringify({ health: { sources: ["src"] } }));
    for (const bin of ["depcruise", "knip"]) {
      chmodSync(f.write(`node_modules/.bin/${bin}`, '#!/bin/sh\nprintf "%s\\n" "$@"\n'), 0o755);
    }
    chmodSync(f.write("pnpm", "#!/bin/sh\nexit 23\n"), 0o755);
    const missing = f.run("check", "imports");
    expect(missing.stdout.trim().split("\n").at(-1)).toBe("src");
    expect(missing.stderr).toContain("missing-css-import");
    expect(missing.status).toBe(1);
    f.write("src/missing.css", ".sample {}");
    expect(f.run("check", "imports").status).toBe(0);
    expect(f.run("check", "circular").stdout).toContain("--cycles");
  });

  it("uses the client design library page and resolves input relative to --root", ({
    onTestFinished,
  }) => {
    const f = client();
    onTestFinished(f.cleanup);
    f.write("repo-cli.json", JSON.stringify({ figma: { pages: ["9:1"] }, uiSource: "components" }));
    f.write("components/Sample.figma.ts", "// node-id=3-5");
    f.write(".config/ui-effects/component-baseline.json", "{}");
    f.write(".config/ui-effects/allowlist.json", "[]");
    f.write(".config/ui-effects/figma-snapshot.json", '{"nodes":{}}');
    const result = f.run(
      "check",
      "ui-effects",
      "--root",
      ".",
      "--figma-script",
      "--design-library",
    );
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain('exportEffects(["3:5"], "9:1")');
    f.write(".config/ui-effects/figma-export.js", "// Client exporter");
    expect(f.run("check", "ui-effects", "--figma-script").stdout).toContain("// Client exporter");
  });

  it("keeps Studio setup out of client commands", ({ onTestFinished }) => {
    const f = client();
    onTestFinished(f.cleanup);
    f.write(".env.development", "SAMPLE=true\n");
    expect(f.run("--help").stdout).not.toMatch(/^ +setup\b/m);
    expect(f.run("setup", "--development").status).not.toBe(0);
    expect(existsSync(join(f.root, ".env.development.local"))).toBe(false);
  });

  it("explains missing integration settings before running external programs", ({
    onTestFinished,
  }) => {
    const f = client();
    onTestFinished(f.cleanup);
    chmodSync(f.write("supabase", "#!/bin/sh\ntouch invoked\n"), 0o755);
    for (const [args, setting] of [
      [["generate", "types"], "supabase.typesFile"],
      [["figma", "sync-ui-models"], "uiModels"],
      [["check", "ui-effects"], "ui-effects"],
    ] as const) {
      const result = f.run(...args);
      expect(result.status).not.toBe(0);
      expect(result.stderr + result.stdout).toContain(setting);
      expect(result.stderr).not.toMatch(/at .*\.(ts|js):\d+/);
    }
    expect(existsSync(join(f.root, "invoked"))).toBe(false);
  });

  it("rejects output paths outside the project, including symlinked parents", ({
    onTestFinished,
  }) => {
    const f = client();
    const other = project();
    onTestFinished(f.cleanup);
    onTestFinished(other.cleanup);
    symlinkSync(other.root, join(f.root, "outside"));
    f.write("source.ts", "export const safe = true;");
    for (const uiSource of ["../outside", "outside"]) {
      f.write(
        "repo-cli.json",
        JSON.stringify({ uiModels: { files: { "model.ts": "source.ts" } }, uiSource }),
      );
      expect(f.run("figma", "sync-ui-models").stderr).toContain("Unsafe");
      expect(existsSync(join(other.root, "model.ts"))).toBe(false);
    }
  });
});
