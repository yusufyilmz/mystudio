import { existsSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { inventory } from "../dashboard/inventory.ts";
import { parseCleanupPlan, resolveCleanupPlan } from "./cleanup-plan.ts";
import { skillFixture } from "./management.fixtures.ts";
import { executeSkillOperations } from "./management.ts";
import { createRegistry } from "./registry.ts";

function fixture() {
  const value = skillFixture();
  onTestFinished(value.cleanup);
  return value;
}

describe("cleanup plans", () => {
  it("supports the audit format and retries toggles safely while rejecting missing removals", () => {
    const { ws, write } = fixture();
    const active = write("repo/.agents/skills/active/SKILL.md", "# active");
    const old = write("repo/.agents/skills/old/SKILL.md", "# old");
    const off = write(".agents/skills/off/SKILL.md.devtools-disabled", "# off");
    const id = inventory("skills", ws).find((row) => row.name === "off")?.id;
    const toggles = [
      { action: "disable", name: "active", path: active, reason: "Synthetic audit" },
      { action: "enable", id, path: dirname(off), scope: "user" },
      { action: "keep", name: "irrelevant" },
    ];
    const plan = parseCleanupPlan({
      skills: [...toggles, { action: "delete", name: "old", path: dirname(old) }],
      summary: { total: 4 },
    });
    const operations = resolveCleanupPlan(ws, plan);
    const registry = createRegistry(() => ({ status: 0, stdout: "[]" }));
    expect(executeSkillOperations(ws, operations, { dryRun: true, registry })).toMatchObject([
      { action: "disable", status: "preview" },
      { action: "enable", status: "preview" },
      { action: "remove", status: "preview" },
    ]);
    expect(existsSync(active)).toBe(true);
    expect(executeSkillOperations(ws, operations, { confirmed: true, registry })).toMatchObject([
      { status: "changed" },
      { status: "changed" },
      { status: "changed" },
    ]);
    expect(() => resolveCleanupPlan(ws, plan)).toThrow(/unknown|stale/i);
    const rerun = resolveCleanupPlan(ws, parseCleanupPlan({ skills: toggles }));
    expect(executeSkillOperations(ws, rerun)).toMatchObject([
      { status: "unchanged" },
      { status: "unchanged" },
    ]);
  });

  it.each([
    null,
    {},
    { skills: [], summary: 3 },
    { skills: [null] },
    { skills: [{ action: "wipe", name: "one" }] },
    { skills: [{ action: "remove" }] },
    { skills: [{ action: "remove", id: 2 }] },
  ])("rejects malformed or unsupported rows: %j", (input) => {
    expect(() => parseCleanupPlan(input)).toThrow(/plan|row/i);
  });

  it("leaves all files untouched for a stale second row or a conflicting duplicate", () => {
    const { ws, write } = fixture();
    const first = write("repo/.agents/skills/first/SKILL.md", "# first");
    write("repo/.agents/skills/second/SKILL.md", "# second");
    const row = { action: "disable", name: "first" };
    expect(() =>
      resolveCleanupPlan(
        ws,
        parseCleanupPlan({
          skills: [row, { action: "remove", name: "second", path: join(ws.root, "moved") }],
        }),
      ),
    ).toThrow(/path/i);
    expect(() =>
      resolveCleanupPlan(ws, parseCleanupPlan({ skills: [row, { ...row, action: "enable" }] })),
    ).toThrow(/conflict/i);
    expect(existsSync(first)).toBe(true);
  });
  it("rejects a keep row that conflicts with removal of the same installed copy", () => {
    const { ws, write } = fixture();
    const file = write("repo/.agents/skills/first/SKILL.md", "# first");
    const id = inventory("skills", ws).find((row) => row.name === "first")?.id;
    const plan = parseCleanupPlan({
      skills: [
        { action: "keep", name: "first", scope: "project" },
        { action: "remove", id },
      ],
    });
    expect(() => resolveCleanupPlan(ws, plan)).toThrow(/conflict/i);
    expect(existsSync(file)).toBe(true);
  });
  it("uses a canonical legacy path assertion to identify one of two exact-name copies", () => {
    const { ws, write } = fixture();
    const project = write("repo/.agents/skills/example/SKILL.md", "# example");
    const user = write(".agents/skills/example/SKILL.md", "# example");
    const plan = parseCleanupPlan({
      skills: [
        { action: "keep", name: "example", path: dirname(user) },
        { action: "disable", name: "example", path: dirname(project) },
      ],
    });
    expect(resolveCleanupPlan(ws, plan)).toMatchObject([{ path: project, scope: "Project" }]);
    expect(existsSync(user)).toBe(true);
    expect(existsSync(project)).toBe(true);
  });
});
