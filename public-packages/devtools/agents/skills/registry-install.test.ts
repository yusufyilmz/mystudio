import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it, onTestFinished, vi } from "vitest";

import { skillFixture } from "./management.fixtures.ts";
import {
  installExternalSkills,
  type ProviderApi,
  previewExternalInstall,
  searchExternalSkills,
} from "./registry-install.ts";

function setup() {
  const fixture = skillFixture();
  onTestFinished(fixture.cleanup);
  const api = {
    getSupportedAgents: vi.fn(() => [
      {
        globalSkillsDir: join(fixture.ws.home, ".claude/skills"),
        id: "claude-code",
        name: "Claude Code",
        projectSkillsDir: ".claude/skills",
        universal: false,
      },
      {
        globalSkillsDir: join(fixture.ws.home, ".agents/skills"),
        id: "universal",
        name: "Universal",
        projectSkillsDir: ".agents/skills",
        universal: true,
      },
    ]),
    installSkills: vi.fn(async () => ({
      failed: [],
      installed: [
        {
          agent: "claude-code",
          mode: "symlink" as const,
          path: fixture.write(".agents/skills/demo/SKILL.md"),
          scope: "global" as const,
          skill: "demo",
        },
      ],
      skipped: [],
      source: {
        input: "owner/repo",
        type: "github" as const,
        url: "https://github.com/owner/repo",
      },
    })),
    resolveSource: vi.fn(async () => ({
      dispose: async () => {},
      skills: [
        { description: "", name: "demo" },
        { description: "", name: "extra" },
      ],
      source: {
        input: "owner/repo",
        type: "github" as const,
        url: "https://github.com/owner/repo",
      },
    })),
    searchSkills: vi.fn(async () => ({
      skills: [
        { match: "exact" as const, name: "demo", source: "owner/repo@demo" },
        {
          match: "exact" as const,
          name: "unsafe",
          source: "https://secret@example.org/my?token=secret@unsafe",
        },
      ],
    })),
  } satisfies ProviderApi;
  return { ...fixture, api };
}

describe("external skills discovery and install", () => {
  it("uses supported structured search and rejects unsafe results", async () => {
    const { api } = setup();
    expect(await searchExternalSkills("demo", "owner", api)).toEqual([
      { name: "demo", source: "owner/repo" },
    ]);
    expect(api.searchSkills).toHaveBeenCalledWith(
      "demo",
      expect.objectContaining({ owner: "owner" }),
    );
  });

  it("previews exact skills without writes and uses the selected global agents for installation", async () => {
    const { api, ws } = setup();
    const request = {
      agents: ["claude-code"],
      scope: "global" as const,
      skills: ["demo"],
      source: "owner/repo",
    };
    expect(await previewExternalInstall(ws, request, api)).toMatchObject({
      agents: ["claude-code"],
      available: ["demo", "extra"],
      scope: "global",
      skills: ["demo"],
      source: "owner/repo",
    });
    expect(existsSync(join(ws.home, ".agents"))).toBe(false);
    expect(api.installSkills).not.toHaveBeenCalled();
    const installed = await installExternalSkills(ws, request, api);
    expect(installed).toMatchObject([{ agent: "claude-code", name: "demo", status: "changed" }]);
    expect(api.installSkills).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        agents: ["claude-code"],
        cwd: ws.root,
        scope: "global",
        skills: ["demo"],
        symlinks: "reject",
      }),
    );
  });

  it.each([
    { skills: ["demo"], source: "--all" },
    { skills: ["demo"], source: "http://127.0.0.1/skill" },
    { skills: ["demo"], source: "https://token@github.com/owner/repo" },
    { skills: [], source: "owner/repo" },
    { skills: ["*"], source: "owner/repo" },
    { skills: ["dem"], source: "owner/repo" },
    { agents: ["--all"], skills: ["demo"], source: "owner/repo" },
  ])("rejects malformed or inexact install input without mutation", async (input) => {
    const { api, ws } = setup();
    await expect(installExternalSkills(ws, input, api)).rejects.toThrow();
    expect(api.installSkills).not.toHaveBeenCalled();
  });

  it("protects a disabled local skill and reports sanitized provider failures", async () => {
    const { api, ws, write } = setup();
    const request = { skills: ["demo"], source: "owner/repo" };
    write("repo/.agents/skills/other/SKILL.md.devtools-disabled", "# other");
    api.installSkills.mockRejectedValueOnce(new Error("https://secret@example.org/repo"));
    await expect(installExternalSkills(ws, request, api)).rejects.toThrow(/provider.*install/i);
    await expect(installExternalSkills(ws, request, api)).resolves.toMatchObject([
      { status: "failed" },
    ]);
    write("repo/.agents/skills/demo/SKILL.md.devtools-disabled", "# demo");
    await expect(installExternalSkills(ws, request, api)).rejects.toThrow(
      /already exists|conflict/i,
    );
    expect(existsSync(join(ws.root, ".agents/skills/demo/SKILL.md"))).toBe(false);
  });
  it("passes a branch pin explicitly instead of treating it as a skill name", async () => {
    const { api, ws } = setup();
    await previewExternalInstall(
      ws,
      { skills: ["demo"], source: "owner/repo@refs/heads/example" },
      api,
    );
    expect(api.resolveSource).toHaveBeenCalledWith(
      "owner/repo",
      expect.objectContaining({ ref: "refs/heads/example" }),
    );
  });
});
