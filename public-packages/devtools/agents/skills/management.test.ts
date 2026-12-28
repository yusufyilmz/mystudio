import { existsSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { inventory } from "../dashboard/inventory.ts";
import { skillFixture } from "./management.fixtures.ts";
import {
  executeSkillOperations,
  previewSkillOperations,
  type SkillSelection,
} from "./management.ts";
import { createRegistry } from "./registry.ts";

let fixture: ReturnType<typeof skillFixture>;
beforeEach(() => {
  fixture = skillFixture();
});
afterEach(() => fixture.cleanup());

function preview(selector: string, options: Partial<SkillSelection> = {}) {
  return previewSkillOperations(fixture.ws, [{ action: "disable", selector, ...options }]);
}

describe("skill previews", () => {
  it("uses exact names and canonical IDs and leaves the filesystem untouched", () => {
    const path = fixture.write("repo/.agents/skills/example/SKILL.md", "# example");
    const id = inventory("skills", fixture.ws).find((row) => row.name === "example")?.id;
    expect(id).toBeDefined();
    expect(preview("example")).toMatchObject([{ id, path, scope: "Project" }]);
    expect(preview(id ?? "", { by: "id" })).toEqual(preview("example"));
    expect(() => preview("exam")).toThrow(/unknown/i);
    expect(existsSync(path)).toBe(true);
    expect(existsSync(`${path}.devtools-disabled`)).toBe(false);
  });

  it("lists ambiguous candidates and uses an explicit scope to disambiguate", () => {
    const project = fixture.write("repo/.agents/skills/duplicate/SKILL.md", "# duplicate");
    const user = fixture.write(".agents/skills/duplicate/SKILL.md", "# duplicate");
    expect(() => preview("duplicate")).toThrow(/ambiguous.*Project.*User/is);
    expect(preview("duplicate", { scope: "User" })).toMatchObject([{ path: user }]);
    expect(preview("duplicate", { scope: "Project" })).toMatchObject([{ path: project }]);
  });

  it("validates the asserted canonical folder or file and rejects stale paths", () => {
    const path = fixture.write("repo/.agents/skills/target/SKILL.md", "# target");
    expect(preview("target", { path: dirname(path) })).toMatchObject([{ path }]);
    expect(preview("target", { path })).toMatchObject([{ path }]);
    expect(() => preview("target", { path: join(fixture.ws.home, "elsewhere") })).toThrow(/path/i);
  });

  it("deduplicates selectors for one canonical skill and counts verified linked agents", () => {
    const path = fixture.write("repo/.agents/skills/linked/SKILL.md", "# linked");
    mkdirSync(join(fixture.ws.root, ".claude"));
    symlinkSync(dirname(dirname(path)), join(fixture.ws.root, ".claude/skills"), "dir");
    const id = inventory("skills", fixture.ws).find((row) => row.name === "linked")?.id ?? "";
    expect(
      previewSkillOperations(fixture.ws, [
        { action: "disable", selector: "linked" },
        { action: "disable", selector: id },
      ]),
    ).toMatchObject([{ id, linkedClients: 1 }]);
  });

  it("rejects managed, conflicting and escaped targets", () => {
    fixture.write("system/skills/managed/SKILL.md", "# managed");
    fixture.write("repo/.agents/skills/conflict/SKILL.md", "# conflict");
    fixture.write("repo/.agents/skills/conflict/SKILL.md.devtools-disabled", "# other");
    const outside = fixture.write("outside/escape/SKILL.md", "# escape");
    symlinkSync(dirname(outside), join(fixture.ws.root, ".agents/skills/escape"), "dir");
    expect(() => preview("managed")).toThrow(/read.only|managed/i);
    expect(() => preview("conflict")).toThrow(/both|conflict/i);
    expect(() => preview("escape")).toThrow(/scope|root/i);
  });
});

describe("batch toggles", () => {
  function batch(...selectors: string[]) {
    return previewSkillOperations(
      fixture.ws,
      selectors.map((selector) => ({ action: "disable", selector })),
    );
  }

  it("reports both changed and already-disabled skills without toggling duplicates twice", () => {
    const active = fixture.write("repo/.agents/skills/alpha/SKILL.md", "# alpha");
    const disabled = fixture.write("repo/.agents/skills/beta/SKILL.md.devtools-disabled", "# beta");
    expect(executeSkillOperations(fixture.ws, batch("alpha", "beta", "alpha"))).toMatchObject([
      { status: "changed" },
      { status: "unchanged" },
    ]);
    expect(existsSync(active)).toBe(false);
    expect(existsSync(`${active}.devtools-disabled`)).toBe(true);
    expect(existsSync(disabled)).toBe(true);
  });

  it("previews changes without renaming the file", () => {
    const file = fixture.write("repo/.agents/skills/alpha/SKILL.md", "# alpha");
    expect(executeSkillOperations(fixture.ws, batch("alpha"), { dryRun: true })).toMatchObject([
      { status: "preview" },
    ]);
    expect(existsSync(file)).toBe(true);
  });

  it("never mutates earlier rows when preview or execution preflight fails", () => {
    const first = fixture.write("repo/.agents/skills/alpha/SKILL.md", "# alpha");
    const last = fixture.write("repo/.agents/skills/beta/SKILL.md", "# beta");
    expect(() => batch("alpha", "unknown")).toThrow(/unknown/i);
    const operations = batch("alpha", "beta");
    writeFileSync(`${last}.devtools-disabled`, "# conflicting");
    expect(executeSkillOperations(fixture.ws, operations)).toMatchObject([
      { status: "skipped" },
      { status: "failed" },
    ]);
    expect(existsSync(first)).toBe(true);
    expect(existsSync(last)).toBe(true);
  });
});

describe("permanent removal", () => {
  it("requires confirmation and removes only the disabled skill folder and its verified individual link", () => {
    const file = fixture.write("repo/.agents/skills/sample/SKILL.md.devtools-disabled", "# sample");
    const resource = fixture.write("repo/.agents/skills/sample/references/readme.md");
    const neighbor = fixture.write("repo/.agents/skills/neighbor/SKILL.md");
    const alias = join(fixture.ws.root, ".claude/skills/sample");
    mkdirSync(dirname(alias), { recursive: true });
    symlinkSync(dirname(file), alias, "dir");
    const operations = preview("sample", { action: "remove" });
    const registry = createRegistry(() => ({ status: 0, stdout: "[]" }));
    expect(
      executeSkillOperations(fixture.ws, operations, { dryRun: true, registry }),
    ).toMatchObject([{ status: "preview" }]);
    expect(executeSkillOperations(fixture.ws, operations, { registry })).toMatchObject([
      { status: "failed" },
    ]);
    expect(existsSync(file)).toBe(true);
    expect(
      executeSkillOperations(fixture.ws, operations, { confirmed: true, registry }),
    ).toMatchObject([{ status: "changed" }]);
    expect(existsSync(file)).toBe(false);
    expect(existsSync(resource)).toBe(false);
    expect(existsSync(neighbor)).toBe(true);
    expect(() => rmSync(alias)).toThrow(/ENOENT/);
  });

  it("delegates an exact tracked canonical target and verifies the provider removed it", () => {
    const file = fixture.write("repo/.agents/skills/tracked/SKILL.md", "# tracked");
    const sibling = fixture.write("repo/.agents/skills/sibling/SKILL.md", "# sibling");
    const lock = fixture.write(
      "repo/skills-lock.json",
      '{"version":1,"skills":{"tracked":{"source":"example/skills"}}}',
    );
    let delegated = false;
    const registry = createRegistry((args) => {
      if (args[0] === "remove") {
        delegated = true;
        rmSync(dirname(file), { recursive: true });
        rmSync(lock);
        return { status: 0, stdout: JSON.stringify([{ name: "tracked", status: "removed" }]) };
      }
      return {
        status: 0,
        stdout: JSON.stringify(
          existsSync(file) && args.includes("--project")
            ? [
                {
                  agentIds: ["universal"],
                  agents: ["Universal"],
                  name: "tracked",
                  path: dirname(file),
                  scope: "project",
                  source: "example/skills",
                  status: "tracked",
                },
              ]
            : [],
        ),
      };
    });
    expect(
      executeSkillOperations(fixture.ws, preview("tracked", { action: "remove" }), {
        confirmed: true,
        registry,
      }),
    ).toMatchObject([{ status: "changed" }]);
    expect(delegated).toBe(true);
    expect(existsSync(sibling)).toBe(true);
  });

  it("refuses a lock-tracked target when provider provenance cannot be verified", () => {
    const file = fixture.write("repo/.agents/skills/sample/SKILL.md", "# sample");
    fixture.write(
      "repo/skills-lock.json",
      '{"version":1,"skills":{"sample":{"source":"owner/repo"}}}',
    );
    const registry = createRegistry(() => ({ status: 1, stdout: "" }));
    expect(
      executeSkillOperations(fixture.ws, preview("sample", { action: "remove" }), {
        confirmed: true,
        registry,
      }),
    ).toMatchObject([{ status: "failed" }]);
    expect(existsSync(file)).toBe(true);
  });
  it("uses the lock key for a normalized disabled provider skill and removes a verified remaining alias", () => {
    const file = fixture.write(
      "repo/.agents/skills/tool-demo/SKILL.md.devtools-disabled",
      "# Tool--Demo",
    );
    const lock = fixture.write(
      "repo/skills-lock.json",
      '{"version":1,"skills":{"Tool--Demo":{"source":"owner/repo"}}}',
    );
    const alias = join(fixture.ws.root, ".claude/skills/tool-demo");
    mkdirSync(dirname(alias), { recursive: true });
    symlinkSync(dirname(file), alias, "dir");
    let argumentsUsed: string[] = [];
    const registry = createRegistry((args) => {
      if (args[0] === "remove") {
        argumentsUsed = args;
        rmSync(dirname(file), { recursive: true });
        rmSync(lock);
        return { status: 0, stdout: JSON.stringify([{ name: "Tool--Demo", status: "removed" }]) };
      }
      return {
        status: 0,
        stdout: JSON.stringify([
          {
            name: "Tool--Demo",
            path: null,
            scope: "project",
            source: "owner/repo",
            status: "missing",
          },
        ]),
      };
    });
    expect(
      executeSkillOperations(fixture.ws, preview("Tool--Demo", { action: "remove" }), {
        confirmed: true,
        registry,
      }),
    ).toMatchObject([{ status: "changed" }]);
    expect(argumentsUsed).toEqual(expect.arrayContaining(["--skill", "Tool--Demo", "claude-code"]));
    expect(() => rmSync(alias)).toThrow(/ENOENT/);
  });
  it("rechecks the canonical entry after the provider preflight and before deletion", () => {
    const file = fixture.write("repo/.agents/skills/sample/SKILL.md", "# sample");
    let checks = 0;
    const registry = createRegistry(() => {
      if (++checks === 2) writeFileSync(file, "# Just edited");
      return { status: 0, stdout: "[]" };
    });
    const results = executeSkillOperations(fixture.ws, preview("sample", { action: "remove" }), {
      confirmed: true,
      registry,
    });
    expect(results).toMatchObject([{ status: "failed" }]);
    expect(existsSync(file)).toBe(true);
  });
});
