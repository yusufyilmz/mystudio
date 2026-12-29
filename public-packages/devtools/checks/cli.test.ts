import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { matchesGlob, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { describe, expect, it } from "vitest";

import { Command } from "commander";

import { commandGroups, registerCommands } from "../cli/register.ts";
import { checkDescriptions } from "../shared/cli/help.ts";
import { repoRoot } from "../shared/repository/repository.ts";

const stagedTasks = ["biome", "markdown", "skills", "catalogs", "conventions", "agents"];

function classifyCheckScript(script: string, command: string) {
  const match = /^(?:pnpm\s+exec\s+)?devtools\s+check(?:\s+(.*)|$)/.exec(
    command.replace(/\s+--pretty(?=\s|$)/, ""),
  );
  if (!match) return undefined;
  const [first, afterSeparator] = match[1]?.trim().split(/\s+/, 2) ?? [];
  if (
    script.startsWith("check:staged:") ||
    first === "--" ||
    first === "biome" ||
    first === "markdown"
  )
    return { kind: "staged", name: first === "--" ? afterSeparator : first } as const;
  if (!first || first.startsWith("-")) return { kind: "default" } as const;
  return { kind: "named", name: first } as const;
}

describe("check entry points", () => {
  const commands = readdirSync(import.meta.dirname, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  registerCommands(new Command("devtools").enablePositionalOptions());
  const routes = commandGroups().find((group) => group.name === "check")?.subcommands ?? {};
  const routeNames = Object.keys(routes);

  function hasKnownTarget(script: string, command: string) {
    const target = classifyCheckScript(script, command);
    if (target?.kind === "staged") return !!target.name && stagedTasks.includes(target.name);
    return target?.kind !== "named" || routeNames.includes(target.name);
  }

  it.each([
    ["devtools check", { kind: "default" }],
    ["devtools check --staged", { kind: "default" }],
    ["pnpm exec devtools check docs format", { kind: "named", name: "docs" }],
    ["devtools check biome", { kind: "staged", name: "biome" }],
    ["devtools check scripts", { kind: "named", name: "scripts" }],
  ])("recognizes %s as a valid check script", (command, target) => {
    expect(classifyCheckScript("sample", command)).toEqual(target);
    expect(hasKnownTarget("sample", command)).toBe(true);
  });

  it("rejects an unknown named check in a root script", () => {
    expect(hasKnownTarget("check:typo", "devtools check made-up")).toBe(false);
  });

  it("keeps every root check script connected to its command", () => {
    const scripts: Record<string, string> = JSON.parse(
      readFileSync(resolve(repoRoot, "package.json"), "utf8"),
    ).scripts;
    for (const [name, command] of Object.entries(scripts)) {
      if (/^(?:pnpm exec )?devtools /.test(command)) expect(command, name).toMatch(/ --pretty$/);
      expect(command, name).not.toMatch(/^node (?:--[^ ]+ )*public-packages\/devtools\//);
      const file = /\b(public-packages\/devtools\/[\w./-]+\.(?:ts|mjs))\b/.exec(command)?.[1];
      if (file) expect(existsSync(resolve(repoRoot, file)), name).toBe(true);
      expect(hasKnownTarget(name, command), `${name}: ${command}`).toBe(true);
    }
    expect(scripts["generate:agents-md"]).toBe("devtools generate agents --pretty");
    expect(scripts["check:health"]).toBe("devtools check health --pretty");
    expect(scripts.verify).toBe("devtools check verify --pretty");
    for (const name of ["prepush", "pr:prepare", "check:conventions:scoped", "verify:types"]) {
      const args = scripts[name]?.split(" ").slice(3) ?? [];
      const checks = args.filter((arg) => arg !== "--pretty");
      expect(checks.length, name).toBeGreaterThan(0);
      for (const script of checks) expect(scripts, name).toHaveProperty([script]);
    }
    expect(scripts["lint:staged"]).toBeDefined();
  });
  it("declares the host tools launched indirectly by the check commands", () => {
    const { devDependencies } = JSON.parse(readFileSync(resolve(repoRoot, "package.json"), "utf8"));
    for (const name of [
      "depcheck",
      "dependency-cruiser",
      "jscpd",
      "knip",
      "markdownlint-cli2",
      "markdownlint-cli2-formatter-pretty",
    ]) {
      expect(devDependencies[name], name).toBeTruthy();
    }
  });

  it("keeps each check entry point in its own folder", () => {
    expect(readdirSync(import.meta.dirname)).not.toContain("cli.ts");
    expect(readdirSync(import.meta.dirname).filter((name) => /^check-/.test(name))).toEqual([]);
    for (const name of commands) {
      expect(existsSync(resolve(import.meta.dirname, name, "cli.ts")), name).toBe(true);
    }
  });

  it("lists each named check once with its registered help description", () => {
    const grouped = {
      health: "checks/health/cli",
      "kebab-folders": "checks/kebab-folders/cli",
      scripts: "checks/scripts/cli",
      verify: "checks/verify/cli",
    };
    const standalone = Object.keys(checkDescriptions);
    expect(commands.toSorted()).toEqual(
      [...standalone, ...Object.keys(grouped), "staged"].toSorted(),
    );
    expect(routeNames.toSorted()).toEqual([...standalone, ...Object.keys(grouped)].toSorted());
    for (const [name, module] of Object.entries(grouped)) expect(routes[name]?.module).toBe(module);
    for (const name of standalone) {
      expect(routes[name]).toMatchObject({
        description: checkDescriptions[name],
        module: `checks/${name}/cli`,
      });
    }

    const cli = resolve(import.meta.dirname, "../cli/index.ts");
    const result = spawnSync(process.execPath, [cli, "check", "--help"], { encoding: "utf8" });
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("Usage: devtools check [command] [options]");
    const rows = [...result.stdout.matchAll(/^ {2}([a-z0-9-]+) +(\S.*)$/gm)].map(
      ([, name, description]) => [name, description],
    );
    expect(rows).toEqual(Object.entries(routes).map(([name, route]) => [name, route.description]));
  });

  it.each(commands)("offers standalone help for %s without running the check", (name) => {
    const cli = resolve(import.meta.dirname, name, "cli.ts");
    const result = spawnSync(process.execPath, [cli, "--help"], { encoding: "utf8" });
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("Usage:");
  });
});

describe("workspace verification scripts", () => {
  const manifest = JSON.parse(readFileSync(resolve(repoRoot, "package.json"), "utf8"));
  const { scripts } = manifest;
  const hook = readFileSync(resolve(repoRoot, ".husky/pre-commit"), "utf8");
  const turboConfig = JSON.parse(readFileSync(resolve(repoRoot, "turbo.json"), "utf8"));
  it("resolves daily commands and check aliases to root scripts", () => {
    const config = JSON.parse(readFileSync(resolve(repoRoot, "repo-cli.json"), "utf8"));
    const names = [...Object.keys(config.agents.commands), ...Object.values<string>(config.checks)];
    expect(names.filter((name) => !scripts[name])).toEqual([]);
  });

  it("runs skill validation and authoring tests exactly once in the static graph", () => {
    const cli = "devtools check skills";
    expect(scripts).toMatchObject({
      "check:skills": `${cli} --pretty`,
      "fix:skills": `${cli} --fix --pretty`,
    });
    expect(scripts["check:agent-authoring"]).toContain("checks/skills/cli.node-test.mjs");
    for (const group of ["//#check:ci:tasks", "//#verify:tasks"]) {
      const { dependsOn } = turboConfig.tasks[group];
      for (const task of ["//#check:skills", "//#check:agent-authoring"]) {
        expect(dependsOn.filter((id: string) => id === task)).toHaveLength(1);
      }
    }
  });

  it("lists every task of a command directly, without nesting one group in another", () => {
    for (const [id, task] of Object.entries<{ dependsOn?: string[] }>(turboConfig.tasks)) {
      if (!id.endsWith(":tasks")) continue;
      expect(
        task.dependsOn?.filter((name) => name.endsWith(":tasks")),
        id,
      ).toEqual([]);
    }
  });

  it.each(["check", "precommit"])("previews the staged checks for %s", (script) => {
    const result = spawnSync("pnpm", ["--silent", script, "--list"], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    expect(result.status, result.stderr).toBe(0);
    const checks = [
      "check:secrets",
      "check:staged:agents",
      "check:staged:catalogs",
      "check:staged:conventions",
      "check:staged:skills",
    ];
    if (script === "check") checks.push("check:staged:biome", "check:staged:markdown");
    const tasks = result.stdout
      .trim()
      .split("\n")
      .map((line) => line.split(" ")[0]);
    expect(tasks.sort()).toEqual(checks.sort());
  });

  it("runs each staged fixer once and keeps Markdown writes in order", () => {
    const rules = Object.entries<string[]>(manifest["lint-staged"]);
    const tools = (file: string) =>
      rules.flatMap(([pattern, commands]) =>
        matchesGlob(file, pattern) ? commands.map((command) => command.split(" ")[0]) : [],
      );
    for (const ext of [
      "js",
      "jsx",
      "ts",
      "tsx",
      "mjs",
      "cjs",
      "mts",
      "cts",
      "json",
      "jsonc",
      "yaml",
      "yml",
    ]) {
      expect(tools(`file.${ext}`)).toEqual(["biome"]);
    }
    expect(tools("guide.md")).toEqual(["biome", "devtools"]);
    expect(tools("guide.mdx")).toEqual(["devtools"]);
    expect(rules.flatMap(([, commands]) => commands)).toContain(
      "devtools check docs lint --fix --no-globs --pretty",
    );
    expect(scripts["lint:staged"]).toContain("--concurrent false");
  });

  it("reruns every Vitest test only when a Vite or Vitest config changes", async () => {
    const { default: config } = await import(
      pathToFileURL(resolve(repoRoot, "vitest.config.mts")).href
    );
    expect(config.test.forceRerunTriggers).toEqual(["**/{vitest,vite}.config.*"]);
  });
  it.each([
    ["apps/devstudio", "apps/devportfolio/src/**/*.tsx"],
    ["public-packages/devtools", ".github/**"],
    ["public-packages/devtools", "turbo.json"],
    ["public-packages/ui", ".agents/skills/using-mystudio-ui/references/CATALOG.md"],
  ])("reruns the %s tests when %s changes", (workspace, file) => {
    const config = JSON.parse(readFileSync(resolve(repoRoot, workspace, "turbo.json"), "utf8"));
    const inputs: string[] = config.tasks?.test?.inputs ?? [];
    expect(inputs[0]).toBe("$TURBO_EXTENDS$");
    expect(inputs).toContain(`$TURBO_ROOT$/${file}`);
  });

  it("verifies with repository checks, affected types and branch tests including Devtools", () => {
    const { tasks } = turboConfig;
    expect(tasks["//#verify:tasks"].dependsOn).toEqual(
      expect.arrayContaining([
        "//#check:catalogs",
        "//#check:conventions:scoped",
        "//#check:design",
        "//#check:docs:format",
        "//#lint:docs",
        "//#check:security",
        "//#check:security:scan",
        "//#check:secrets",
        "//#verify:types",
        "//#test:verify",
      ]),
    );
    expect(scripts["check:conventions:scoped"]).toBe(
      "devtools check --changed=origin/main check:conventions --pretty",
    );
    expect(scripts["verify:types"]).toBe("devtools check --changed=origin/main typecheck --pretty");
    expect(scripts["test:changed"]).toBe("vitest run --changed --passWithNoTests");
    expect(scripts["test:verify"]).toContain("vitest run --changed=origin/main --passWithNoTests");
    expect(scripts["test:verify"]).toContain("pnpm test");
    expect(scripts["test:affected"]).toBe("turbo run test --affected --continue --concurrency=2");
    expect(tasks["//#test:verify"].cache).toBe(false);
    expect(scripts["typecheck:affected"]).toBe("turbo run typecheck --affected --continue");
    expect(turboConfig.global.ui).toBe("tui");
    expect(turboConfig.tasks["//#check:security"].cache).toBe(false);
    expect(turboConfig.tasks["//#check:security:scan"].cache).toBe(false);
    expect(turboConfig.tasks["//#check:secrets"].cache).toBe(false);
    expect(scripts["build:verify"]).toBe("turbo run build storybook-app#build-storybook");
    // `check` and `verify` are the only two commands a change needs.
    for (const name of ["verify:affected", "verify:full", "check:quick", "check:project"]) {
      expect(scripts[name], name).toBeUndefined();
    }
    expect(scripts.postbuild).toBeUndefined();
  });

  it("runs branch tests directly on pre-push and exposes four unit test commands", () => {
    expect(scripts.prepush).toBe(
      "devtools check --changed=origin/main lint typecheck lint:docs check:links test:verify --pretty",
    );
    const unitCommands = Object.keys(scripts).filter((name) =>
      /^(test(?!:(coverage|e2e|publish|storybook))|verify:(tests|unit)|check:unit)(:|$)/.test(name),
    );
    expect(unitCommands.sort()).toEqual(["test", "test:affected", "test:changed", "test:verify"]);
  });

  it("prepares before verification while keeping install and verification read-only for sources", () => {
    expect(scripts.prepare).toBe("husky");
    expect(scripts.check).toBe("devtools check --staged --pretty");
    expect(scripts.check).not.toContain("pnpm format &&");
    expect(scripts["pr:new"]).toContain(
      "pnpm pr:prepare --require-clean && pnpm verify && pnpm pr:push",
    );
    // Staged fixes come first so that every later check, and the secret scan, reads the final content.
    expect(scripts.precommit).toBe("devtools check --staged --fix --pretty");
    expect(hook.trim()).toBe("exec pnpm run precommit");
  });

  it("only schedules uncached staged tasks without the static graph", () => {
    for (const name of stagedTasks) {
      const task = `check:staged:${name}`;
      expect(classifyCheckScript(task, scripts[task])).toEqual({ kind: "staged", name });
      expect(turboConfig.tasks[`//#${task}`]).toEqual({ cache: false });
    }
  });

  it("keeps configured Turbo checks connected to root commands", () => {
    for (const [id, task] of Object.entries<{ dependsOn?: string[] }>(turboConfig.tasks)) {
      if (!id.startsWith("//#")) continue;
      if (!task.dependsOn?.length) expect(scripts[id.slice(3)], id).toBeTruthy();
      for (const dependency of task.dependsOn ?? []) {
        if (dependency.startsWith("//#")) expect(turboConfig.tasks[dependency], id).toBeDefined();
      }
    }
  });
});
