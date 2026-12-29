import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, it } from "vitest";

import type { Violation } from "./check.ts";

const cli = fileURLToPath(new URL("../../cli/index.ts", import.meta.url));
const roots: string[] = [];
const env = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_") && k !== "STAGED_CHECK_ROOT"),
);
function project(files: Record<string, string>) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "conventions-probe-")));
  roots.push(root);
  for (const [file, text] of Object.entries({ "package.json": '{"private":true}', ...files })) {
    const path = join(root, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  const invoke = (args: string[], vars: NodeJS.ProcessEnv = {}) =>
    spawnSync(process.execPath, [cli, "check", "conventions", ...args], {
      cwd: root,
      encoding: "utf8",
      env: { ...env, ...vars },
    });
  const run = (args: string[] = [], vars: NodeJS.ProcessEnv = {}) => {
    const r = invoke(["--json", ...args], vars);
    if (r.error) throw r.error;
    if (!r.stdout.trim()) throw new Error(r.stderr || "The conventions command returned no report");
    const issues = JSON.parse(r.stdout);
    if (!Array.isArray(issues)) throw new Error("Expected an array of convention findings");
    return { issues, log: r.stderr, status: r.status };
  };
  return {
    git: (...args: string[]) =>
      execFileSync(
        "git",
        [
          "-c",
          "user.name=Test",
          "-c",
          "user.email=test@example.com",
          "-c",
          "core.hooksPath=/dev/null",
          ...args,
        ],
        { cwd: root, env },
      ),
    invoke,
    names: () => readdirSync(join(root, "src")).sort(),
    read: (file: string) => readFileSync(join(root, "src", file), "utf8"),
    root,
    run,
  };
}
const value = "export const x = 1;\n";

describe("conventions command", () => {
  afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, { force: true, recursive: true });
  });
  it("rename only module references", () => {
    const p = project({
      "src/consumer.ts":
        'import {x} from "./ReadMe"; export const label="./ReadMe"; export const y=x;',
      "src/ReadMe.ts": value,
    });
    assert.equal(p.run(["--fix"]).status, 0);
    assert.equal(
      p.read("consumer.ts"),
      'import {x} from "./read-me"; export const label="./ReadMe"; export const y=x;',
    );
  });
  it("reject both colliding destinations", () => {
    const p = project({ "src/ReadMe.ts": value, "src/read_me.ts": value });
    const before = p.names();
    const preview = p.run(["--fix", "--dry-run"]);
    assert.deepEqual(p.names(), before);
    const applied = p.run(["--fix"]);
    assert.deepEqual(p.names(), before);
    assert.equal(applied.status, 1);
    assert.match(preview.log, /collision|conflict/i);
  });
  it("rename an owner and its companion once", () => {
    const p = project({
      "src/use-value.test.ts": 'import {useValue} from "./use-value";',
      "src/use-value.ts": "export function useValue(){return 1;}",
    });
    assert.equal(p.run(["--fix"]).status, 0);
    assert.deepEqual(p.names(), ["useValue.test.ts", "useValue.ts"]);
    assert.equal(p.read("useValue.test.ts"), 'import {useValue} from "./useValue";');
    assert.deepEqual(p.run(["--fix"]).issues, []);
  });
  it("include unchanged importers of deleted targets", () => {
    const p = project({
      "src/index.ts": 'export {x} from "./used";',
      "src/used.ts": value,
      "tsconfig.json": "{}",
    });
    p.git("init", "--quiet");
    p.git("add", ".");
    p.git("commit", "-qm", "base");
    unlinkSync(join(p.root, "src/used.ts"));
    const r = p.run(["--changed"]);
    assert.equal(r.status, 1);
    assert.ok(
      r.issues.some((i: Violation) => i.file === "src/index.ts" && i.rule === "relative-import"),
    );
  });
  it("recognize literal import() and require() of test support", () => {
    const p = project({
      "src/data.fixtures.ts": value,
      "src/main.ts": 'const a = import("./data.fixtures");\nconst b = require("./data.fixtures");',
    });
    assert.equal(p.run().issues.filter((i: Violation) => i.rule === "fixture-imports").length, 2);
  });
  it("honor the selected staged snapshot in both directions", () => {
    const clean = project({ "src/correct.ts": value });
    const bad = project({ "src/Wrong_Name.ts": value });
    const check = (a: ReturnType<typeof project>, b: ReturnType<typeof project>) =>
      a.run([], { STAGED_CHECK_ROOT: b.root }).status;
    assert.deepEqual([check(clean, bad), check(bad, clean)], [1, 0]);
  });
  it("project defaults, package overrides and strict filtering", () => {
    const p = project({
      "package.json": JSON.stringify({ private: true, workspaces: ["packages/*"] }),
      "packages/ui-kit/package.json": '{"name":"@example/ui-kit"}',
      "packages/ui-kit/src/Bad_Name.ts": value,
      "packages/ui-kit/src/index.ts": 'export * from "./Bad_Name";',
      "packages/ui/package.json": '{"name":"@example/ui"}',
      "packages/ui/src/Bad_Name.ts": value,
      "packages/ui/src/index.ts": 'export * from "./Bad_Name";',
      "repo-cli.json": JSON.stringify({
        conventions: {
          packages: {
            "@example/ui": { rules: { "file-naming": "off", "wildcard-export": "error" } },
          },
          rules: { "file-naming": "warning", "wildcard-export": "off" },
        },
      }),
    });
    const result = p.run();
    assert.equal(result.status, 1);
    assert.deepEqual(
      result.issues.map((i: Violation) => [i.file, i.rule, i.severity]).sort(),
      [
        ["packages/ui-kit/src/Bad_Name.ts", "file-naming", "warning"],
        ["packages/ui/src/index.ts", "wildcard-export", "error"],
      ].sort(),
    );
    assert.equal(p.run(["--warnings"]).status, 0);
    assert.equal(p.run(["--warnings", "--strict"]).status, 1);
    assert.deepEqual(p.run(["--path", "packages/ui", "--rule", "file-naming"]).issues, []);
  });
  it("disabled and informational rules cannot trigger fixes", () => {
    for (const level of ["off", "info"]) {
      const p = project({
        "repo-cli.json": JSON.stringify({ conventions: { rules: { "file-naming": level } } }),
        "src/Bad_Name.ts": value,
      });
      const result = p.run(["--fix", "--strict"]);
      assert.deepEqual(p.names(), ["Bad_Name.ts"]);
      assert.equal(result.status, 0);
      assert.deepEqual(
        result.issues.map((i: Violation) => i.severity),
        level === "off" ? [] : ["info"],
      );
    }
  });
  it("invalid settings stop fixes before any write", () => {
    const p = project({
      "repo-cli.json": '{"conventions":{"rules":{"file-namng":"warning"}}}',
      "src/Bad_Name.ts": value,
    });
    const r = spawnSync(process.execPath, [cli, "check", "conventions", "--fix"], {
      cwd: p.root,
      encoding: "utf8",
      env,
    });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /conventions\.rules\.file-namng/);
    assert.deepEqual(p.names(), ["Bad_Name.ts"]);
  });
  it("project and workspace ignores combine for one rule only", () => {
    const p = project({
      "package.json": JSON.stringify({ private: true, workspaces: ["packages/*"] }),
      "packages/ui-kit/package.json": '{"name":"@example/ui-kit"}',
      "packages/ui-kit/src/generated/Bad_Name.ts": value,
      "packages/ui-kit/src/One_Off.ts": value,
      "packages/ui/package.json": '{"name":"@example/ui"}',
      "packages/ui/src/generated/nested/Bad_Name.ts": value,
      "packages/ui/src/legacy-next/Bad_Name.ts": value,
      "packages/ui/src/legacy/Bad_Name.ts": 'import "./data.fixtures";',
      "packages/ui/src/legacy/data.fixtures.ts": value,
      "packages/ui/src/One_Off.ts": value,
      "repo-cli.json": JSON.stringify({
        conventions: {
          ignore: { "file-naming": ["**/generated/**", "src/Bad_Name.ts"] },
          packages: {
            "@example/ui": { ignore: { "file-naming": ["src/legacy/", "src/One_Off.ts"] } },
          },
        },
      }),
      "src/Bad_Name.ts": value,
    });
    const result = p.run(["--rule", "file-naming"]);
    assert.deepEqual(
      result.issues.map((i: Violation) => i.file).sort(),
      ["packages/ui-kit/src/One_Off.ts", "packages/ui/src/legacy-next/Bad_Name.ts"].sort(),
    );
    assert.equal(p.run(["--rule", "fixture-imports"]).issues.length, 1);
  });
  it("an ignored filename cannot trigger a rename", () => {
    const p = project({
      "repo-cli.json": JSON.stringify({
        conventions: {
          ignore: { "file-naming": ["src/Bad_Name.ts"] },
        },
      }),
      "src/Bad_Name.ts": value,
    });
    for (const flags of [["--fix", "--dry-run"], ["--fix"]]) {
      const r = p.run(["--rule", "file-naming", "--strict", ...flags]);
      assert.deepEqual(p.names(), ["Bad_Name.ts"]);
      assert.equal(r.status, 0);
      assert.deepEqual(r.issues, []);
    }
  });
  it("reject an escaping ignore pattern before writing", () => {
    const p = project({
      "repo-cli.json": '{"conventions":{"ignore":{"file-naming":["../outside/**"]}}}',
      "src/Bad_Name.ts": value,
    });
    const r = spawnSync(process.execPath, [cli, "check", "conventions", "--fix"], {
      cwd: p.root,
      encoding: "utf8",
      env,
    });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /conventions\.ignore\.file-naming\[0\]/);
    assert.deepEqual(p.names(), ["Bad_Name.ts"]);
  });

  it("returns the same moves and import edits in preview and apply, including qualified companions", () => {
    const p = project({
      "src/chat.store.initial.stories.ts": "import './chat.store';",
      "src/chat.store.test.ts": "import './chat.store'; import('./chat.store');",
      "src/chat.store.ts": value,
      "src/other.ts": "import './chat.store'; const label = './chat.store';",
    });
    const initial = p.names();
    const args = ["--path", "src/chat.store.ts", "--report", "--fix", "--format=json"];
    const preview = p.invoke([...args, "--dry-run"]);
    const proposed = JSON.parse(preview.stdout);
    assert.equal(preview.status, 1, preview.stderr);
    assert.deepEqual(p.names(), initial);
    assert.equal(proposed.fixes.status, "proposed");
    assert.equal(proposed.fixes.moves.length, 3);
    assert.equal(proposed.fixes.edits.length, 3);
    const applied = p.invoke(args);
    const actual = JSON.parse(applied.stdout);
    assert.equal(applied.status, 0, applied.stderr);
    assert.equal(actual.fixes.status, "applied");
    assert.deepEqual(actual.fixes.moves, proposed.fixes.moves);
    assert.deepEqual(actual.fixes.edits, proposed.fixes.edits);
    assert.deepEqual(actual.findings, []);
    assert.equal(p.read("other.ts"), "import './chat-store'; const label = './chat.store';");
    assert.deepEqual(p.run(["--fix"]).issues, []);
  });

  it("blocks a rename if a required importer is ignored for its initiating rule", () => {
    const p = project({
      "repo-cli.json": '{"conventions":{"ignore":{"file-naming":["src/importer.ts"]}}}',
      "src/Bad_Name.ts": value,
      "src/importer.ts": 'import "./Bad_Name";',
    });
    const preview = p.invoke(["--fix", "--dry-run", "--json", "--report"]);
    const apply = p.invoke(["--fix", "--json", "--report"]);
    assert.equal(preview.status, 1);
    assert.equal(apply.status, 1);
    assert.deepEqual(
      JSON.parse(preview.stdout).fixes.blocked,
      JSON.parse(apply.stdout).fixes.blocked,
    );
    assert.match(preview.stderr, /src\/importer.ts.*project ignore/);
    assert.deepEqual(p.names(), ["Bad_Name.ts", "importer.ts"]);
  });

  it("allows a required repair when only an unrelated rule is ignored", () => {
    const p = project({
      "repo-cli.json": '{"conventions":{"ignore":{"fixture-imports":["src/importer.ts"]}}}',
      "src/Bad_Name.ts": value,
      "src/importer.ts": 'import "./Bad_Name";',
    });
    assert.equal(p.run(["--fix"]).status, 0);
    assert.equal(p.read("importer.ts"), 'import "./bad-name";');
  });

  it("reports project and owning package ignores together without parsing source", () => {
    const p = project({
      "package.json": '{"workspaces":["packages/*","packages/*/nested/*"]}',
      "packages/ui/nested/child/package.json": '{"name":"child"}',
      "packages/ui/package.json": '{"name":"@example/ui"}',
      "packages/ui/src/old/Bad_Name.ts": "<unparseable?!",
      "repo-cli.json": JSON.stringify({
        conventions: {
          ignore: { "file-naming": ["**/old/**"] },
          packages: {
            "@example/ui": {
              ignore: { "file-naming": ["src/old/"] },
              rules: { "file-naming": "warning" },
            },
          },
          rules: { "file-naming": "off" },
        },
      }),
    });
    const explain = (file: string) =>
      JSON.parse(p.invoke(["--explain", "file-naming", "--path", file, "--json"]).stdout);
    const result = explain("packages/ui/src/old/Bad_Name.ts");
    assert.equal(result.level, "warning");
    assert.equal(result.packageName, "@example/ui");
    assert.deepEqual(result.ignoredBy, [
      { base: ".", pattern: "**/old/**", scope: "project" },
      { base: "packages/ui", pattern: "src/old/", scope: "package" },
    ]);
    assert.equal(explain("packages/ui/nested/child/src/Main.ts").level, "off");
    assert.deepEqual(explain("packages/ui/src/old").ignoredBy, []);
    assert.equal(p.invoke(["--list-rules", "--fix"]).status, 1);
    assert.equal(JSON.parse(p.invoke(["--list-rules", "--json"]).stdout).length, 14);
  });

  it("uses the disposable Git index's severity and ignore policy on a partial stage", () => {
    const p = project({
      "repo-cli.json":
        '{"conventions":{"rules":{"file-naming":"error"},"ignore":{"file-naming":["src/Bad_Name.ts"]}}}',
      "src/Bad_Name.ts": value,
    });
    const staged = project({});
    p.git("init", "--quiet");
    p.git("add", ".");
    p.git("checkout-index", "--all", "--force", `--prefix=${staged.root}/`);
    writeFileSync(
      join(p.root, "repo-cli.json"),
      '{"conventions":{"rules":{"file-naming":"error"}}}',
    );
    assert.equal(p.run().status, 1);
    assert.deepEqual(p.run([], { STAGED_CHECK_ROOT: staged.root }).issues, []);
    assert.equal(p.invoke(["--fix"], { STAGED_CHECK_ROOT: staged.root }).status, 1);
    assert.equal(p.run(["--root", p.root], { STAGED_CHECK_ROOT: staged.root }).status, 1);
    assert.deepEqual(staged.names(), ["Bad_Name.ts"]);
  });

  it("shows one-based locations in native JSON and AI reports", () => {
    const p = project({
      "src/data.fixtures.ts": value,
      "src/module.ts": '\nimport "./data.fixtures";',
    });
    const pretty = p.invoke(["--format", "json", "--pretty", "--no-color"]);
    const ai = p.invoke(["--format", "ai"]);
    assert.equal(pretty.status, 1);
    assert.match(pretty.stdout, /\n {2}\{/);
    assert.deepEqual(JSON.parse(pretty.stdout), p.run().issues);
    assert.match(ai.stdout, /src\/module.ts:2:8.*fixture-imports/);
    assert.equal(ai.status, 1);
    assert.equal(ai.stdout.includes("\x1b"), false);
  });
  it("checks paths with literal route brackets in an unpacked project", () => {
    const p = project({
      "repo-cli.json":
        '{"conventions":{"ignore":{"file-naming":["src/.generated/**","src/app/(studio)/[id]/Bad_Name.ts"]}}}',
      "src/.generated/[id]/Bad_Name.ts": value,
      "src/app/(studio)/[id]/Bad_Name.ts": value,
      "src/app/(studio)/i/Bad_Name.ts": value,
    });
    const files = p.run(["--rule", "file-naming"]).issues.map((issue: Violation) => issue.file);
    assert.deepEqual(files, ["src/app/(studio)/i/Bad_Name.ts"]);
    assert.deepEqual(
      p.run(["--path", "src/app/(studio)/[id]", "--rule", "file-naming"]).issues,
      [],
    );
    const report = p.invoke(["--path", "src/app/(studio)/[id]", "--report", "--json"]);
    assert.equal(JSON.parse(report.stdout).scope.files, 1);
  });

  it("includes a deleted implicit index reference without a tsconfig", () => {
    const p = project({
      "src/consumer.ts": 'export { x } from "./used";',
      "src/other.ts": 'import "./unrelated";',
      "src/used/index.ts": value,
    });
    p.git("init", "--quiet");
    p.git("add", ".");
    p.git("commit", "-qm", "base");
    unlinkSync(join(p.root, "src/used/index.ts"));
    p.git("add", "-u");
    const result = p.run(["--changed"]);
    assert.equal(result.status, 1);
    assert.deepEqual(
      result.issues.map((issue: Violation) => issue.file),
      ["src/consumer.ts"],
    );
    assert.deepEqual(p.run(["--changed", "--path", "src/other.ts"]).issues, []);
  });
  it("checks support modules reached through relative package resolution", () => {
    const p = project({
      "src/fixture-alias/__fixtures__/target.js": "module.exports = {};",
      "src/fixture-alias/package.json": '{"main":"./__fixtures__/target.js"}',
      "src/module.ts": 'import "./fixture-alias"; import("./data.fixtures?raw");',
    });
    const result = p.run(["--rule", "fixture-imports"]);
    assert.equal(result.status, 1);
    assert.deepEqual(
      result.issues.map((item: Violation) => item.file),
      ["src/module.ts", "src/module.ts"],
    );
  });
});
