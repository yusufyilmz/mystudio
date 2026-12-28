import { dirname, join } from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import { inventory } from "../dashboard/inventory.ts";
import { skillFixture } from "./management.fixtures.ts";
import { createRegistry, enrichSkills } from "./registry.ts";

function fixture() {
  const value = skillFixture();
  onTestFinished(value.cleanup);
  return value;
}

describe("official Skills registry adapter", () => {
  it("uses explicit scoped list and named removal arguments", () => {
    const { ws } = fixture();
    const calls: unknown[] = [];
    const registry = createRegistry((args, context) => {
      calls.push({ args, context });
      return {
        status: 0,
        stdout: JSON.stringify(args[0] === "list" ? [] : [{ name: "sample", status: "removed" }]),
      };
    });
    registry.list(ws, "project");
    registry.remove(ws, "global", "sample", ["claude-code", "cursor"]);
    expect(calls).toEqual([
      {
        args: ["list", "--json", "--project", "--no-config"],
        context: { cwd: ws.root, home: ws.home },
      },
      {
        args: [
          "remove",
          "--skill",
          "sample",
          "--agent",
          "claude-code",
          "cursor",
          "--global",
          "--yes",
          "--json",
          "--no-config",
        ],
        context: { cwd: ws.root, home: ws.home },
      },
    ]);
  });

  it("fails safely when removal has a partial result or provider stdout contains an error", () => {
    const { ws } = fixture();
    const registry = createRegistry(() => ({
      status: 1,
      stderr: "https://private-secret@example.org/repo?token=secret",
      stdout: JSON.stringify([{ keptByAgents: ["Cursor"], name: "sample", status: "removed" }]),
    }));
    expect(() => registry.remove(ws, "global", "sample", ["codex"])).toThrow(/remove|remain/i);
  });

  it("joins by scope and canonical path, deduplicates agents, and hides private URL components", () => {
    const { ws, write } = fixture();
    const project = write("repo/.agents/skills/sample/SKILL.md", "# sample");
    const global = write(".agents/skills/sample/SKILL.md.devtools-disabled", "# sample");
    write("repo/.agents/skills/local/SKILL.md", "# local");
    const registry = createRegistry((args) => ({
      status: 0,
      stdout: JSON.stringify(
        args.includes("--global")
          ? [
              {
                agentIds: ["github-copilot", "github-copilot"],
                agents: ["GitHub Copilot", "GitHub Copilot"],
                name: "sample",
                path: dirname(global),
                scope: "global",
                source: "https://user:secret@github.com/different/repo.git?key=private#hidden",
                status: "tracked",
              },
            ]
          : [
              {
                agentIds: ["grok"],
                agents: ["Grok Build"],
                name: "sample",
                path: dirname(project),
                scope: "project",
                source: "owner/repository",
                status: "tracked",
              },
              {
                name: "local",
                path: join(ws.root, ".agents/skills/local"),
                scope: "project",
                status: "untracked",
              },
            ],
      ),
    }));
    const rows = enrichSkills(inventory("skills", ws), ws, registry);
    expect(rows.find(({ path }) => path === project)).toMatchObject({
      agentIds: ["grok"],
      agents: ["Grok Build"],
      sourceKey: "owner/repository",
    });
    expect(rows.find(({ enabled }) => !enabled)).toMatchObject({
      agentIds: ["github-copilot"],
      agents: ["GitHub Copilot"],
      enabled: false,
      sourceKey: "different/repo",
    });
    expect(rows.find(({ name }) => name === "local")).toMatchObject({ sourceKey: "local" });
    expect(JSON.stringify(rows)).not.toMatch(/secret|key=private|#hidden/);
  });

  it("shows unknown provenance when the provider cannot verify it", () => {
    const { ws, write } = fixture();
    write("repo/.agents/skills/sample/SKILL.md", "# sample");
    const registry = createRegistry(() => ({ status: 1, stdout: "" }));
    expect(enrichSkills(inventory("skills", ws), ws, registry)).toMatchObject([
      { agentIds: [], agents: [], registryStatus: "unknown", sourceKey: "unknown" },
    ]);
  });
  it("does not enrich an enabled local copy from missing lock data or borrow agents across copies", () => {
    const { ws, write } = fixture();
    const first = write("repo/.agents/skills/sample/SKILL.md", "# sample");
    const other = write("repo/.claude/skills/sample/SKILL.md", "# sample");
    const local = write("repo/.agents/skills/local/SKILL.md", "# local");
    const provider = createRegistry((args) => ({
      status: 0,
      stdout: JSON.stringify(
        args.includes("--project")
          ? [
              {
                agentIds: ["github-copilot"],
                agents: ["GitHub Copilot"],
                name: "sample",
                path: dirname(first),
                scope: "project",
                source: "owner/repo",
                status: "tracked",
              },
              {
                name: "local",
                path: null,
                scope: "project",
                source: "other/old-repo",
                status: "missing",
              },
            ]
          : [],
      ),
    }));
    const rows = enrichSkills(inventory("skills", ws), ws, provider);
    expect(rows.find(({ path }) => path === first)).toMatchObject({
      agents: [],
      sourceKey: "unknown",
    });
    expect(rows.find(({ path }) => path === other)).toMatchObject({
      agents: ["Claude Code"],
      sourceKey: "unknown",
    });
    expect(rows.find(({ path }) => path === local)).toMatchObject({ sourceKey: "unknown" });
  });
});
