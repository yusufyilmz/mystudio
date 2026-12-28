import { spawnSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative } from "node:path";

import {
  clean,
  type Item,
  inside,
  localSkillAgents,
  suffix,
  type Workspace,
} from "../dashboard/inventory.ts";
import { sharedSkills, skillSource } from "./install.ts";
import { plainObject, type RegistryScope, registryFolderName } from "./registry-lock.ts";

export type RegistryRunner = (
  args: string[],
  context: { cwd: string; home: string },
) => { status: number | null; stdout: string; stderr?: string };

const safeIdentity = /^[a-z0-9][a-z0-9._-]{0,127}$/i;
const repository = /^[a-z0-9][a-z0-9_.-]*\/[a-z0-9][a-z0-9_.-]*$/i;
const require = createRequire(import.meta.url);
export const externalSkillName = /^[a-z0-9][a-z0-9 ._'-]{0,127}$/i;

const runProvider: RegistryRunner = (args, { cwd, home }) => {
  const localHome = realpathSync(homedir());
  const env = {
    ...process.env,
    HOME: home,
    USERPROFILE: home,
    ...(home !== localHome && {
      XDG_CONFIG_HOME: join(home, ".config"),
      XDG_DATA_HOME: join(home, ".local/share"),
      XDG_STATE_HOME: join(home, ".local/state"),
    }),
  };
  const child = spawnSync(process.execPath, [require.resolve("skills/bin/cli.mjs"), ...args], {
    cwd,
    encoding: "utf8",
    env,
    maxBuffer: 8 * 1024 * 1024,
    shell: false,
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 20_000,
  });
  return { status: child.status, stderr: child.stderr ?? "", stdout: child.stdout ?? "" };
};

function parseRows(text: string) {
  const rows: unknown = JSON.parse(text);
  if (!Array.isArray(rows) || !rows.every(plainObject))
    throw new Error("Invalid registry response.");
  return rows as Record<string, unknown>[];
}

export function normalizeSource(source: string): string | undefined {
  const label = source.trim().toLowerCase();
  if (["@mystudio/devtools", "local", "unknown"].includes(label)) return label;
  if (repository.test(label)) return label.replace(/\.git$/, "");
  try {
    const url = new URL(source);
    if (!["https:", "http:", "ssh:"].includes(url.protocol)) return;
    if (["github.com", "gitlab.com"].includes(url.hostname)) {
      const [owner, repo] = url.pathname.toLowerCase().split("/").filter(Boolean);
      const key = `${owner ?? ""}/${repo ?? ""}`;
      return repository.test(key) ? key.replace(/\.git$/, "") : undefined;
    }
  } catch {
    // Includes local paths and arbitrary strings that should not be displayed.
  }
  return undefined;
}

export function sourceLabel(key: string) {
  if (key === "local") return "Local / untracked";
  if (key === "unknown") return "Unknown";
  if (key === "@mystudio/devtools") return "Bundled / MyStudio";
  return key;
}

type RegistryStatus = "tracked" | "modified" | "untracked" | "missing";
export type RegistryRecord = {
  agents: { id: string; label: string }[];
  name: string;
  path?: string;
  scope: RegistryScope;
  source?: string;
  status: RegistryStatus;
};

function registryStatus(value: unknown): value is RegistryStatus {
  return (
    value === "tracked" || value === "modified" || value === "untracked" || value === "missing"
  );
}

function registryRows(result: ReturnType<RegistryRunner>, scope: RegistryScope): RegistryRecord[] {
  try {
    if (result.status !== 0 || result.stderr?.trim()) throw new Error();
    return parseRows(result.stdout).map((row) => {
      if (typeof row.name !== "string" || row.scope !== scope || !registryStatus(row.status))
        throw new Error();
      const names: unknown[] = Array.isArray(row.agents) ? row.agents : [];
      const ids: unknown[] = Array.isArray(row.agentIds) ? row.agentIds : [];
      const agents = new Map<string, { id: string; label: string }>();
      for (const [index, id] of ids.entries()) {
        const label = names[index];
        if (
          typeof id === "string" &&
          safeIdentity.test(id) &&
          typeof label === "string" &&
          clean(label) &&
          !/[:@/?#]/.test(label)
        )
          agents.set(id, { id, label: clean(label).slice(0, 100) });
      }
      const source = [row.source, row.sourceUrl]
        .flatMap((value) => (typeof value === "string" ? [normalizeSource(value)] : []))
        .find(Boolean);
      return {
        agents: [...agents.values()],
        name: row.name,
        path: typeof row.path === "string" && isAbsolute(row.path) ? row.path : undefined,
        scope,
        source,
        status: row.status,
      };
    });
  } catch {
    throw new Error("The Skills provider could not verify installed skills.");
  }
}

export function createRegistry(runner = runProvider) {
  return {
    list(ws: Workspace, scope: RegistryScope) {
      return registryRows(
        runner(["list", "--json", `--${scope}`, "--no-config"], { cwd: ws.root, home: ws.home }),
        scope,
      );
    },
    remove(ws: Workspace, scope: RegistryScope, name: string, agents: string[]) {
      if (
        !safeIdentity.test(name) ||
        !agents.length ||
        agents.some((agent) => !safeIdentity.test(agent))
      )
        throw new Error("The provider removal target could not be verified.");
      const result = runner(
        [
          "remove",
          "--skill",
          name,
          "--agent",
          ...agents,
          ...(scope === "global" ? ["--global"] : []),
          "--yes",
          "--json",
          "--no-config",
        ],
        { cwd: ws.root, home: ws.home },
      );
      try {
        const [row, extra] = parseRows(result.stdout);
        if (
          result.status !== 0 ||
          !row ||
          extra ||
          row.name !== name ||
          row.status !== "removed" ||
          (Array.isArray(row.keptByAgents) && row.keptByAgents.length)
        )
          throw new Error();
      } catch {
        throw new Error(
          "The Skills provider did not fully remove the selected skill. Refresh the inventory.",
        );
      }
    },
  };
}

export type SkillRegistry = ReturnType<typeof createRegistry>;
export const registry = createRegistry();

export function registryContext(item: Item, ws: Workspace) {
  if (item.scope === "System") return;
  if (item.scope === "User") return { scope: "global" as const, ws };
  const root =
    item.scope === "Folder"
      ? ws.levels.toReversed().find((level) => level !== ws.root && inside(level, item.path))
      : ws.root;
  return root ? { scope: "project" as const, ws: { ...ws, root } } : undefined;
}

export function canonicalRegistryPath(record: RegistryRecord, ws: Workspace) {
  if (!record.path) {
    // The pinned CLI reports null paths for disabled lock entries.
    return record.status === "missing" && safeIdentity.test(record.name)
      ? join(
          record.scope === "global" ? ws.home : ws.root,
          ".agents/skills",
          registryFolderName(record.name),
          "SKILL.md",
        )
      : undefined;
  }
  try {
    const directory = basename(record.path) === "SKILL.md" ? dirname(record.path) : record.path;
    return join(realpathSync(directory), "SKILL.md");
  } catch {
    return undefined;
  }
}

function verifiedBundle(item: Item, ws: Workspace) {
  const folder = basename(dirname(item.path));
  if (
    item.path !== join(ws.root, ".agents/skills", folder, "SKILL.md") ||
    !Object.hasOwn(sharedSkills, folder)
  )
    return false;
  try {
    const entry = item.enabled ? item.path : item.path + suffix;
    return readFileSync(entry).equals(readFileSync(join(skillSource(folder), "SKILL.md")));
  } catch {
    return false;
  }
}

export type EnrichedSkill = Item & {
  agentIds: string[];
  agents: string[];
  registrySource: string | null;
  registryStatus: RegistryStatus | "unknown" | "bundled";
  sourceKey: string;
};

export function enrichSkills(
  items: Item[],
  ws: Workspace,
  provider: SkillRegistry = registry,
): EnrichedSkill[] {
  const indexes = new Map<string, Map<string, RegistryRecord | null>>();
  const copyCounts = new Map<string, number>();
  for (const item of items) {
    for (const alias of new Set([item.name, basename(dirname(item.path))])) {
      const key = `${item.scope}:${alias.toLowerCase()}`;
      copyCounts.set(key, (copyCounts.get(key) ?? 0) + 1);
    }
  }
  return items.map((item) => {
    const ctx = registryContext(item, ws);
    let match: RegistryRecord | null | undefined;
    if (ctx) {
      const key = `${ctx.scope}:${ctx.ws.root}`;
      let rows = indexes.get(key);
      if (!rows) {
        rows = new Map();
        indexes.set(key, rows);
        try {
          for (const record of provider.list(ctx.ws, ctx.scope)) {
            const path = canonicalRegistryPath(record, ctx.ws);
            if (path) rows.set(path, rows.has(path) ? null : record);
          }
        } catch {
          /* Missing provider metadata leaves this scope unknown. */
        }
      }
      const record = rows.get(item.path);
      if (
        record &&
        !(record.status === "missing" && item.enabled) &&
        ![record.name, item.name, basename(dirname(item.path))].some(
          (name) => (copyCounts.get(`${item.scope}:${name.toLowerCase()}`) ?? 0) > 1,
        )
      )
        match = record;
    }
    const agents = new Map(localSkillAgents(item).map((agent) => [agent.id, agent.label]));
    for (const agent of match?.agents ?? []) agents.set(agent.id, agent.label);
    const bundled = (!match || match.status === "untracked") && verifiedBundle(item, ws);
    const source = bundled ? "@mystudio/devtools" : match?.source;
    return {
      ...item,
      agentIds: [...agents.keys()],
      agents: [...agents.values()],
      registrySource: source ?? null,
      registryStatus: bundled ? "bundled" : (match?.status ?? "unknown"),
      sourceKey: source ?? (match?.status === "untracked" ? "local" : "unknown"),
    };
  });
}

export function globalAgentRoot(ws: Workspace, path: string) {
  const home = homedir();
  return inside(home, path) ? join(ws.home, relative(home, path)) : path;
}
