import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join, resolve, sep } from "node:path";

/** Exercise the installed binaries in a project with no checkout, workspaces or host tasks. */
export async function checkClientCommands(t, dir) {
  let completed = false;
  await t.test("runs installed devtools commands in a standalone app", (client) => {
    const root = join(dir, "client app");
    const bin = join(dir, "node_modules/.bin");
    const src = join(root, "src");
    mkdirSync(src, { recursive: true });
    const write = (file, value) => writeFileSync(join(root, file), value);
    const read = (file) => readFileSync(join(root, file), "utf8");
    // Exclude the checkout but retain package managers installed by the CI runner.
    const checkout = resolve(import.meta.dirname, "../../../..") + sep;
    const env = {
      FIGMA_ACCESS_TOKEN: "",
      HOME: dir,
      npm_config_userconfig: join(root, ".npmrc"),
      PATH: [
        bin,
        ...process.env.PATH.split(delimiter).filter(
          (part) => part && !resolve(part).startsWith(checkout),
        ),
      ].join(delimiter),
    };
    const execute = (command, ...args) =>
      execFileSync(join(bin, command), args, { cwd: src, encoding: "utf8", env });
    const cli = (...args) => execute("devtools", ...args);
    write(
      "package.json",
      JSON.stringify({
        exports: { default: "./src/index.ts", import: "./src/index.ts" },
        name: "standalone-sample",
        scripts: { "check:sample": "node sample.mjs", test: "node sample.mjs" },
        version: "1.0.0",
      }),
    );
    write("src/index.ts", "export const SampleWidget = 1;\n");
    write("README.md", "# Standalone sample\n");
    write("sample.mjs", 'console.log("client", JSON.stringify(process.argv.slice(2)));\n');

    const commands = Array.from(
      cli("--help").matchAll(/^ {2}([a-z][\w-]+)\s/gm),
      ([, name]) => name,
    );
    client.assert.ok(commands.includes("check") && commands.includes("generate"));
    client.assert.ok(!commands.includes("setup"));
    for (const command of commands) {
      if (command !== "help" && command !== "check") {
        client.assert.match(cli(command, "--help"), /Usage:/, command);
      }
    }
    const checkHelp = cli("check", "--help");
    client.assert.match(checkHelp, /^Usage: devtools check \[command\] \[options\]/);
    const [, checkList] = checkHelp.split("\nCommands:\n");
    client.assert.ok(checkList, "Missing check commands");
    const checks = checkList
      .trimEnd()
      .split("\n")
      .map((row) => {
        const match = /^ {2}([a-z0-9-]+) +\S/.exec(row);
        client.assert.ok(match, `Missing check name or description: ${row}`);
        return match[1];
      });
    client.assert.equal(new Set(checks).size, checks.length);
    client.assert.ok(!checks.includes("staged"));
    for (const command of [
      "accessibility",
      "docs",
      "env",
      "health",
      "kebab-folders",
      "licenses",
      "links",
      "lint",
      "security-scan",
      "skills",
    ]) {
      client.assert.ok(checks.includes(command), command);
      client.assert.match(cli("check", command, "--help"), /^Usage:/, command);
    }
    client.assert.match(cli("check", "exports"), /standalone-sample/);
    client.assert.match(cli("generate", "catalog"), /Generated 1/);
    client.assert.match(read("CATALOG.md"), /\| SampleWidget \|/);
    client.assert.match(
      read("CATALOG.md"),
      /devtools lookup "standalone-sample" --package standalone-sample/,
    );
    client.assert.match(read("CATALOG.md"), /\[package\.json\]\(package\.json\)/);
    client.assert.match(cli("check", "catalogs"), /Checked 1/);
    client.assert.match(cli("generate", "agents", "--dry-run"), /standalone-sample/);
    client.assert.equal(existsSync(join(root, "AGENTS.md")), false);
    cli("generate", "agents");
    cli("check", "agents");
    cli("check", "links", "--no-external");
    client.assert.ok(JSON.parse(execute("devtools", "lookup", "SampleWidget")).sources.symbol > 0);
    mkdirSync(join(root, "node_modules/@mystudio/ui"), { recursive: true });
    write("node_modules/@mystudio/ui/package.json", '{"version":"9.0.0"}');
    write(
      "node_modules/@mystudio/ui/CATALOG.md",
      "<!-- BEGIN:component-catalog -->\n\nButton\n\n<!-- END:component-catalog -->\n",
    );
    client.assert.match(
      cli("skills", "install", "using-mystudio-ui"),
      /using-mystudio-ui\/SKILL\.md/,
    );
    client.assert.match(read(".agents/skills/using-mystudio-ui/SKILL.md"), /@mystudio\/ui/);
    cli("skills", "install", "manage-skills");
    client.assert.match(
      cli("skills", "--cli", "--cwd", root, "--search", "manage-skills"),
      /enabled\s+manage-skills · Project/,
    );
    const manager = ".agents/skills/manage-skills/SKILL.md";
    const installed = read(manager);
    write(manager, `${installed}\nOld instructions.\n`);
    client.assert.match(
      cli("skills", "install", "--update", "--dry-run"),
      /Would write .*manage-skills/,
    );
    client.assert.notEqual(read(manager), installed);
    cli("skills", "install", "--update");
    client.assert.equal(read(manager), installed);
    client.assert.doesNotMatch(cli("skills", "install", "--update"), /Wrote/);
    const forwarded = /client \["--flag","a b"\]/;
    client.assert.match(cli("check", "scripts", "sample", "--flag", "a b"), forwarded);
    client.assert.match(cli("check", "unit", "--flag", "a b"), forwarded);
    write("package-lock.json", "{}");
    client.assert.match(cli("check", "unit", "--flag", "a b"), forwarded);
    cli("check", "size", "--files");
    cli("check", "todos");
    write(
      "src/results.json",
      JSON.stringify({
        stats: { expected: 1, flaky: 0, skipped: 0, unexpected: 0 },
        suites: [],
      }),
    );
    client.assert.match(cli("ci", "playwright-summary", "Browser", "results.json"), /1 passed/);
    mkdirSync(join(src, "screenshots"));
    cli("ci", "visual-report", "results.json", "screenshots", "review.html");
    client.assert.match(read("src/review.html"), /No differences/);
    write(
      "repo-cli.json",
      JSON.stringify({
        figma: {
          fileUrl: "https://www.figma.com/design/Example/sample",
          pages: ["3:5"],
          register: "design.csv",
        },
        uiModels: { files: { "sample.ts": "src/index.ts" } },
        uiSource: "client-ui",
      }),
    );
    cli("figma", "sync-ui-models", "--dry-run");
    client.assert.equal(existsSync(join(root, "client-ui")), false);
    cli("figma", "sync-ui-models");
    cli("figma", "sync-ui-models", "--check");
    client.assert.match(read("client-ui/sample.ts"), /SampleWidget/);

    write(
      "design.csv",
      "record,figma_nodes,export,source,stories,tests,css,code_connect\nfamily,3:5,SampleWidget,src/index.ts,,,,",
    );
    for (const [version, opacity] of [
      ["1", 1],
      ["2", 0.5],
    ]) {
      const document = { children: [], id: "3:5", name: "Sample", opacity, type: "COMPONENT" };
      write(`${version}.json`, JSON.stringify({ nodes: { "3:5": { document } }, version }));
    }
    const diff = cli("figma", "diff", "--from", "1.json", "--to", "2.json", "--json");
    client.assert.equal(JSON.parse(diff).changes[0].code.export, "SampleWidget");

    mkdirSync(join(root, "node_modules/.bin"), { recursive: true });
    const figmaBin = join(root, "node_modules/.bin/figma");
    writeFileSync(figmaBin, '#!/bin/sh\nprintf "%s\\n" "$@"\n', { mode: 0o755 });
    const passed = JSON.parse(cli("--json", "figma", "parse", "--", "--format", "other"));
    client.assert.deepEqual(passed.output.slice(-2), ["--format", "other"]);

    const coverage = Object.fromEntries(
      ["nodes", "usage", "variables", "styles", "text"].map((key) => [key, { status: "complete" }]),
    );
    const fixture = {
      coverage,
      fileKey: "SampleFigma",
      nodes: [
        { id: "1:1", name: "Library", parentId: null, type: "CANVAS" },
        {
          bounds: { height: 900, width: 900, x: 0, y: 0 },
          id: "1:2",
          name: "Example",
          parentId: "1:1",
          type: "FRAME",
        },
        {
          bounds: { height: 40, width: 100, x: 100, y: 200 },
          id: "1:3",
          name: "Greeting",
          parentId: "1:2",
          text: "Hello",
          type: "TEXT",
        },
        {
          bounds: { height: 100, width: 200, x: 950, y: 0 },
          id: "1:4",
          name: "Old card",
          parentId: "1:1",
          published: false,
          type: "COMPONENT",
        },
      ],
      resources: { styles: {}, variables: {} },
      revision: "100",
      roots: ["1:1"],
      schemaVersion: 1,
      scope: "file",
      source: "fixture",
    };
    write("src/design.json", JSON.stringify(fixture));
    const figmaReport = (command, ...args) => JSON.parse(cli("--json", "figma", command, ...args));
    const offline = (command, ...args) =>
      figmaReport(command, "--snapshot", "design.json", ...args);
    const figmaHelp = cli("figma", "--help");
    for (const verb of [
      "doctor",
      "snapshot",
      "inspect",
      "tsx",
      "audit",
      "tokens",
      "clean",
      "layout",
      "compact",
      "squash",
      "organize",
      "validate",
    ]) {
      client.assert.match(figmaHelp, new RegExp(`^  ${verb}\\s`, "m"));
      client.assert.match(cli("figma", verb, "--help"), /^Usage:/, verb);
    }
    client.assert.equal(figmaReport("doctor").summary.catalog, "available");
    client.assert.equal(offline("inspect", "--node", "1:2").command, "inspect");
    offline(
      "tsx",
      "--node",
      "1:2",
      "--name",
      "SampleView",
      "--explain",
      "--output",
      "SampleView.tsx",
    );
    client.assert.match(read("src/SampleView.tsx"), /SampleView/);
    client.assert.equal(offline("audit", "--scope", "file").command, "audit");
    client.assert.equal(offline("clean", "--scope", "file", "--unused").command, "clean");
    for (const command of ["compact", "squash"]) {
      offline(command, "--node", "1:2", "--output", `${command}.json`);
    }
    client.assert.equal(read("src/compact.json"), read("src/squash.json"));
    client.assert.equal(offline("validate", "--plan", "compact.json").summary.valid, true);

    mkdirSync(join(root, ".config/ui-effects"), { recursive: true });
    write(".config/ui-effects/component-baseline.json", "{}");
    write(".config/ui-effects/allowlist.json", "[]");
    write(".config/ui-effects/figma-snapshot.json", '{"nodes":{}}');
    write("client-ui/Sample.figma.ts", "// node-id=3-5");
    const script = cli("check", "ui-effects", "--figma-script");
    client.assert.match(script, /async function exportEffects/);
    client.assert.ok(script.includes('return await exportEffects(["3:5"], null);'));
    completed = true;
  });
  // Node reports a failed subtest without rejecting its promise. Stop before retaining the archive.
  t.assert.ok(completed, "Standalone client checks did not complete");
}
