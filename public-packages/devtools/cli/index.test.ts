import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

function invoke(...args: string[]) {
  return spawnSync(process.execPath, [join(import.meta.dirname, "index.ts"), ...args], {
    encoding: "utf8",
  });
}

describe("devtools executable", () => {
  it("lists standalone checks, staged checks, verification and health", () => {
    const { status, stdout } = invoke("--help");
    expect(status).toBe(0);
    for (const heading of ["Project tools", "Git workflows", "Host integrations"])
      expect(stdout).toContain(heading);
    for (const command of ["check", "generate", "pr", "figma"]) {
      expect(stdout).toContain(command);
    }
  });

  it("advertises output controls and validates them before command help", () => {
    const { stdout } = invoke("--help");
    for (const flag of ["--format", "--pretty", "--no-pretty", "--color", "--no-color"]) {
      expect(stdout).toContain(flag);
    }
    const invalid = invoke("check", "unit", "--format=xml", "--help");
    expect(invalid.status).toBe(1);
    expect(invalid.stdout).toBe("");
    expect(invalid.stderr).toContain("format");
    expect(invoke("check", "--format", "ai", "unit", "--help").stdout).toContain(
      "Usage: devtools check unit",
    );
  });

  it("includes every registered command in the generated catalog", async () => {
    const { renderCommandCatalog } = await import("./catalog.ts");
    const { program } = await import("./index.ts");
    const catalog = renderCommandCatalog();
    for (const command of program.commands) {
      expect(catalog).toContain(`| \`devtools ${command.name()}\` |`);
    }
    for (const command of ["audit", "diff", "export", "generate", "validate"]) {
      expect(catalog).toContain(`| \`devtools tokens ${command}\` |`);
    }
    for (const command of [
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
      expect(catalog).toContain(`| \`devtools figma ${command}\` |`);
    }
    for (const command of ["list", "enable", "disable", "remove", "apply", "find", "install"])
      expect(catalog).toContain(`| \`devtools skills ${command}\` |`);
  });

  it.each([
    ["agents"],
    ["setup"],
    ["publish"],
    ["fix:tailwind"],
    ["verify:changeset"],
    ["testing"],
    ["check", "security-scan"],
    ["generate", "exports"],
    ["figma", "diff"],
    ["ai-report"],
    ["check"],
    ["check", "scripts"],
    ["ci"],
    ["clean"],
    ["figma"],
    ["generate", "catalog"],
    ["generate", "agents"],
    ["lookup"],
    ["pr"],
    ["skills"],
    ["skills", "list"],
    ["skills", "enable"],
    ["skills", "disable"],
    ["skills", "remove"],
    ["skills", "delete"],
    ["skills", "apply"],
    ["skills", "find"],
    ["skills", "install"],
    ["storybook"],
    ["tokens"],
    ["tokens", "audit"],
    ["tokens", "diff"],
    ["tokens", "export"],
    ["tokens", "generate"],
    ["tokens", "validate"],
  ])("exposes %s help without running its actions", (...command) => {
    const { status, stderr, stdout } = invoke(...command, "--format=ai", "--help");
    expect(status, stderr).toBe(0);
    expect(stdout).toContain("Usage: ");
  });

  it("audits tokens in the caller's directory with the shared output formats", () => {
    const cwd = mkdtempSync(join(tmpdir(), "devtools-token-cli-"));
    const audit = (...flags: string[]) =>
      spawnSync(
        process.execPath,
        [
          join(import.meta.dirname, "index.ts"),
          "tokens",
          "audit",
          "--config",
          "manifest.json",
          ...flags,
        ],
        { cwd, encoding: "utf8" },
      );
    try {
      writeFileSync(
        join(cwd, "manifest.json"),
        JSON.stringify({ inputs: ["index.css"], schemaVersion: 1, sourceRoot: "." }),
      );
      writeFileSync(join(cwd, "index.css"), ":root { --ink: #123; }");
      for (const format of ["json", "ai"]) {
        const { status, stderr, stdout } = audit("--format", format);
        expect(status, stderr).toBe(0);
        expect(stderr).toBe("");
        expect(JSON.parse(stdout)).toMatchObject({ counts: { declarations: 1, files: 1 } });
        expect(stdout).not.toContain("\u001B[");
      }
      expect(audit("--format", "text").stdout).toContain("1 declaration");
      writeFileSync(
        join(cwd, "manifest.json"),
        JSON.stringify({ inputs: ["index.css"], mappings: [], schemaVersion: 1, sourceRoot: "." }),
      );
      const unmapped = audit("--format", "json");
      expect(unmapped.status).toBe(1);
      expect(JSON.parse(unmapped.stdout)).toMatchObject({ unclassified: ["--ink"] });
      expect(unmapped.stderr).toContain("index.css:1:9");
      writeFileSync(join(cwd, "index.css"), '@import "missing.css";');
      const invalid = audit("--format", "json");
      expect(invalid.status).toBe(1);
      expect(invalid.stderr).toContain("index.css:1:1");
      expect(invalid.stdout).toBe("");
    } finally {
      rmSync(cwd, { force: true, recursive: true });
    }
  });

  it("describes every command in a readable list with examples", () => {
    const { stdout } = invoke("--help");
    expect(stdout).toContain("Usage: devtools <command> [options]");
    expect(stdout).toContain("Examples");
    expect(stdout).not.toContain("[args...]");
    const names = stdout
      .split("\n")
      .filter(
        (line) => /^ {2}[a-z][a-z0-9:-]* {2,}\S/.test(line) && !line.startsWith("  devtools "),
      );
    expect(names.length).toBeGreaterThan(8);
    for (const line of names) expect(line).toMatch(/^ {2}[a-z][a-z0-9:-]* {2,}\S/);
    expect(stdout).not.toContain("\u001B[");
  });

  it("adds color only when the terminal supports it", () => {
    const { stdout } = spawnSync(
      process.execPath,
      [join(import.meta.dirname, "index.ts"), "--help"],
      {
        encoding: "utf8",
        env: { ...process.env, FORCE_COLOR: "1", NO_COLOR: undefined, TERM: "xterm" },
      },
    );
    expect(stdout).toContain("\u001B[");
  });

  it("opens the help of a named command and rejects unknown names", () => {
    const { status, stdout } = invoke("help", "check", "boundaries");
    expect(status).toBe(0);
    expect(stdout).toContain("Usage: devtools check boundaries");
    expect(invoke("help").stdout).toContain("Usage: devtools <command>");
    const unknown = invoke("help", "nope");
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toContain("unknown command 'nope'");
  });

  it("prints its version without taking options from commands", () => {
    const { version } = JSON.parse(
      readFileSync(join(import.meta.dirname, "../package.json"), "utf8"),
    ) as { version: string };
    expect(invoke("--version").stdout.trim()).toBe(version);
    expect(invoke("lookup", "--version").stdout.trim()).not.toBe(version);
  });

  it("passes options to the selected check without starting other checks", () => {
    const { status, stdout } = invoke("check", "boundaries", "--help");
    expect(status).toBe(0);
    expect(stdout).toContain("Usage: devtools check boundaries");
    expect(stdout).not.toContain("accessibility");
  });

  it("forwards a flag and a space-containing argument as separate script arguments", () => {
    const cwd = mkdtempSync(join(tmpdir(), "devtools-check-script-"));
    try {
      writeFileSync(
        join(cwd, "package.json"),
        JSON.stringify({ scripts: { "check:sample": "node sample.mjs" } }),
      );
      writeFileSync(join(cwd, "package-lock.json"), "{}");
      writeFileSync(join(cwd, "sample.mjs"), "console.log(JSON.stringify(process.argv.slice(2)));");
      const { status, stderr, stdout } = spawnSync(
        process.execPath,
        [join(import.meta.dirname, "index.ts"), "check", "scripts", "sample", "--flag", "a b"],
        { cwd, encoding: "utf8" },
      );
      expect(status, stderr).toBe(0);
      expect(stdout.trim().split("\n").at(-1)).toBe('["--flag","a b"]');
    } finally {
      rmSync(cwd, { force: true, recursive: true });
    }
  });

  it("returns a nonzero status on invalid input and never runs arbitrary paths", () => {
    const invalid = invoke("check", "made-up");
    expect(invalid.status).toBe(1);
    expect(invalid.stderr).toContain("'made-up'");
    expect(invoke("check", "../package").status).not.toBe(0);
    expect(invoke("check", "verify", "--resume").status).not.toBe(0);
  });
});
