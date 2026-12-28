import { existsSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join } from "node:path";
import { Readable } from "node:stream";

import { describe, expect, it, onTestFinished, vi } from "vitest";

import { skillFixture } from "../skills/management.fixtures.ts";
import { createRegistry } from "../skills/registry.ts";
import type { ProviderApi } from "../skills/registry-install.ts";
import { inventory } from "./inventory.ts";
import { createDashboardHandler } from "./server.ts";

const host = "127.0.0.1:38765";
const headers = {
  "content-type": "application/json",
  host,
  origin: `http://${host}`,
  "x-devtools": "fixture-token",
};

function dashboardFixture(api?: (fixture: ReturnType<typeof skillFixture>) => ProviderApi) {
  const fixture = skillFixture();
  onTestFinished(fixture.cleanup);
  const registry = createRegistry(() => ({ status: 0, stdout: "[]" }));
  const handler = createDashboardHandler(fixture.ws, {
    days: 7,
    host: () => host,
    page: "skills",
    providerApi: api?.(fixture),
    registry,
    token: "fixture-token",
  });
  async function post(body: unknown, override: Partial<typeof headers> = {}, raw = false) {
    const req = Object.assign(
      Readable.from([
        Buffer.from(
          raw ? String(body) : JSON.stringify({ days: 7, page: "skills", ...(body as object) }),
        ),
      ]),
      {
        headers: { ...headers, ...override },
        method: "POST",
        url: "/",
      },
    ) as unknown as IncomingMessage;
    let status = 0;
    let result: Record<string, unknown> = {};
    const res = {
      end(value?: string) {
        if (value) result = JSON.parse(value);
      },
      setHeader() {},
      writeHead(value: number) {
        status = value;
        return this;
      },
    } as unknown as ServerResponse;
    await handler(req, res);
    return { result, status };
  }
  const id = (name: string) => inventory("skills", fixture.ws).find((row) => row.name === name)?.id;
  return { ...fixture, id, post };
}

describe("dashboard skill operations", () => {
  it("uses validated IDs for single and batch state changes", async () => {
    const { id, post, write } = dashboardFixture();
    const first = write("repo/.agents/skills/first/SKILL.md", "# first");
    const second = write("repo/.agents/skills/second/SKILL.md", "# second");
    const result = await post({ action: "disable", ids: [id("first"), id("second")] });
    expect(result).toMatchObject({
      result: { results: [{ status: "changed" }, { status: "changed" }] },
      status: 200,
    });
    expect(existsSync(first)).toBe(false);
    expect(existsSync(second)).toBe(false);
    expect((await post({ action: "enable", ids: [id("first")] })).status).toBe(200);
    expect(existsSync(first)).toBe(true);
    expect(existsSync(second)).toBe(false);
  });

  it("requires a fresh remove preview and a single-use explicit confirmation", async () => {
    const { id, post, write } = dashboardFixture();
    const file = write("repo/.agents/skills/demo/SKILL.md", "# demo");
    const ids = [id("demo")];
    expect((await post({ action: "remove", ids })).status).toBe(400);
    const preview = await post({ action: "remove-preview", ids });
    expect(preview).toMatchObject({
      result: { results: [{ name: "demo", path: file, status: "preview" }] },
      status: 200,
    });
    expect(existsSync(file)).toBe(true);
    const result = await post({ action: "remove", confirmation: preview.result.confirmation, ids });
    expect(result).toMatchObject({ result: { results: [{ status: "changed" }] }, status: 200 });
    expect(existsSync(file)).toBe(false);
    expect(
      (await post({ action: "remove", confirmation: preview.result.confirmation, ids })).status,
    ).toBe(409);
  });

  it("rejects invalid token, origin, host, oversized or unrecognized data before any mutation", async () => {
    const { id, post, write } = dashboardFixture();
    const file = write("repo/.agents/skills/demo/SKILL.md", "# demo");
    const payload = { action: "disable", ids: [id("demo")] };
    expect((await post(payload, { "x-devtools": "wrong" })).status).toBe(403);
    expect((await post(payload, { origin: "http://example.test" })).status).toBe(403);
    expect((await post(payload, { host: "example.test" })).status).toBe(404);
    expect((await post({ ...payload, path: file })).status).toBe(400);
    expect((await post({ ...payload, action: "delete-anywhere" })).status).toBe(400);
    expect((await post("{", {}, true)).status).toBe(400);
    expect((await post("x".repeat(66_000), {}, true)).status).toBe(413);
    expect(
      (await post({ ...payload, ids: Array.from({ length: 501 }, () => id("demo")) })).status,
    ).toBe(400);
    expect(existsSync(file)).toBe(true);
  });

  it("keeps locked candidates and valid neighbors unchanged when batch preflight fails", async () => {
    const { id, post, write } = dashboardFixture();
    const file = write("repo/.agents/skills/demo/SKILL.md", "# demo");
    const locked = write("system/skills/locked/SKILL.md", "# locked");
    expect((await post({ action: "disable", ids: [id("demo"), id("locked")] })).status).toBe(409);
    expect(existsSync(file)).toBe(true);
    expect(existsSync(locked)).toBe(true);
  });
});

describe("dashboard Find and Install", () => {
  it("keeps a shared Project selection out of the User home", async () => {
    const { post, ws } = dashboardFixture();
    ws.root = ws.home;
    expect((await post({ action: "shared-preview", names: ["manage-skills"] })).status).toBe(409);
    expect(existsSync(join(ws.home, ".agents/skills/manage-skills/SKILL.md"))).toBe(false);
  });

  it("previews and installs only the confirmed shared selection", async () => {
    const { post, ws } = dashboardFixture();
    const file = join(ws.root, ".agents/skills/manage-skills/SKILL.md");
    const preview = await post({ action: "shared-preview", names: ["manage-skills"] });
    expect(preview).toMatchObject({
      result: { preview: [{ name: "manage-skills" }] },
      status: 200,
    });
    expect(existsSync(file)).toBe(false);
    expect(
      (await post({ action: "shared-install", confirmation: preview.result.confirmation })).status,
    ).toBe(200);
    expect(existsSync(file)).toBe(true);
    expect(
      (await post({ action: "shared-install", confirmation: preview.result.confirmation })).status,
    ).toBe(409);
  });

  it("discovers skills through the stub, previews without writing and installs only the approved target", async () => {
    const { post, ws } = dashboardFixture(({ ws, write }) => ({
      getSupportedAgents: () => [
        {
          globalSkillsDir: join(ws.home, ".agents/skills"),
          id: "universal",
          name: "Universal",
          projectSkillsDir: ".agents/skills",
          universal: true,
        },
      ],
      installSkills: vi.fn(async () => ({
        failed: [],
        installed: [
          {
            agent: "universal",
            mode: "symlink" as const,
            path: write("repo/.agents/skills/demo/SKILL.md", "# demo"),
            scope: "project" as const,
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
        skills: [{ description: "", name: "demo" }],
        source: {
          input: "owner/repo",
          type: "github" as const,
          url: "https://github.com/owner/repo",
        },
      })),
      searchSkills: vi.fn(async () => ({
        skills: [{ match: "exact" as const, name: "demo", source: "owner/repo@demo" }],
      })),
    }));
    expect(await post({ action: "find", query: "demo" })).toMatchObject({
      result: { matches: [{ name: "demo", source: "owner/repo" }] },
      status: 200,
    });
    const file = join(ws.root, ".agents/skills/demo/SKILL.md");
    const preview = await post({
      action: "external-preview",
      agents: ["universal"],
      scope: "project",
      skills: ["demo"],
      source: "owner/repo",
    });
    expect(preview).toMatchObject({
      result: { preview: { scope: "project", skills: ["demo"] } },
      status: 200,
    });
    expect(existsSync(file)).toBe(false);
    expect(
      (
        await post({
          action: "external-install",
          confirmation: preview.result.confirmation,
          scope: "global",
        })
      ).status,
    ).toBe(400);
    expect(
      await post({ action: "external-install", confirmation: preview.result.confirmation }),
    ).toMatchObject({
      result: { results: [{ name: "demo", status: "changed" }] },
      status: 200,
    });
    expect(existsSync(file)).toBe(true);
  });
});
