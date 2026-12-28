import { lstatSync, realpathSync } from "node:fs";
import { basename, dirname, isAbsolute, resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

import {
  clean,
  type Item,
  inside,
  localSkillAgents,
  renameSkillEntry,
  type SkillLocation,
  type SkillScope,
  skillInventory,
  suffix,
  type Workspace,
} from "../dashboard/inventory.ts";
import { registry, type SkillRegistry } from "./registry.ts";
import { previewRemoval, removeSkill } from "./remove.ts";

export type SkillAction = "enable" | "disable" | "remove";
export type SkillSelection = {
  action: SkillAction;
  selector: string;
  scope?: SkillScope;
  path?: string;
  by?: "id" | "name";
  expectedName?: string;
};

type EntryStamp = { ino: number; dev: number; mtimeMs: number; size: number };
export type SkillOperation = Item & {
  action: SkillAction;
  linkedClients: number;
  root: string;
  locations: SkillLocation[];
  stamp: EntryStamp;
};

export function assertSkillEntry(item: Item, root: string): EntryStamp {
  const folder = dirname(item.path);
  if (
    folder === root ||
    !inside(root, folder) ||
    realpathSync(root) !== root ||
    realpathSync(folder) !== folder
  ) {
    throw new Error(`Skill is outside its allowed root: ${clean(item.path)}.`);
  }
  const enabled = lstatSync(item.path, { throwIfNoEntry: false });
  const disabled = lstatSync(item.path + suffix, { throwIfNoEntry: false });
  if (enabled && disabled)
    throw new Error("Both skill filenames exist. Resolve the conflict first.");
  const current = item.enabled ? enabled : disabled;
  if (!current?.isFile()) throw new Error("Skill entry changed. Refresh and retry.");
  const { ino, dev, mtimeMs, size } = current;
  return { dev, ino, mtimeMs, size };
}

function canonicalFolder(path: string) {
  try {
    return realpathSync(path);
  } catch {
    return undefined;
  }
}

export function pathMatchesSkill(item: Item, path: string) {
  const full = resolve(path);
  const entry = ["SKILL.md", `SKILL.md${suffix}`].includes(basename(full));
  return isAbsolute(path) && canonicalFolder(entry ? dirname(full) : full) === dirname(item.path);
}

export function previewSkillOperations(ws: Workspace, selections: SkillSelection[]) {
  const { items, locations } = skillInventory(ws);
  const itemsById = new Map(items.map((item) => [item.id, item]));
  const operations = new Map<string, SkillOperation>();
  for (const { action, selector, scope, path, by, expectedName } of selections) {
    if (!selector.trim() || /[\p{Cc}/\\]/u.test(selector))
      throw new Error("Invalid skill selector.");
    const exactId = by !== "name" ? itemsById.get(selector) : undefined;
    const candidates = exactId
      ? [exactId]
      : items.filter((item) => by !== "id" && item.name === selector);
    const scoped = candidates.filter((item) => !scope || item.scope === scope);
    const matches =
      path === undefined ? scoped : scoped.filter((item) => pathMatchesSkill(item, path));
    if (path !== undefined && scoped.length && !matches.length)
      throw new Error(`Stale path for ${clean(selector)}. Refresh the inventory and plan.`);
    const [item] = matches;
    if (!item) throw new Error(`Unknown or stale skill: ${clean(selector)}.`);
    if (matches.length > 1)
      throw new Error(
        `Ambiguous skill ${clean(selector)}. Choose an ID:\n${matches.map((row) => `  ${row.id} · ${row.scope} · ${clean(row.path)}`).join("\n")}`,
      );
    if (item.locked || item.scope === "System")
      throw new Error(`${clean(item.name)} is read-only: ${item.note || "Managed skill"}.`);
    if (expectedName !== undefined && expectedName !== item.name)
      throw new Error("Stale skill name for this ID. Refresh the plan.");

    const previous = operations.get(item.id);
    if (previous) {
      if (previous.action !== action)
        throw new Error(`Conflicting actions for ${clean(item.name)}.`);
      continue;
    }
    const aliases = locations.get(item.path) ?? [];
    const canonical = aliases.find(
      (location) => location.folder === dirname(item.path) && location.scope === item.scope,
    );
    if (!canonical) throw new Error(`Skill is outside its allowed root: ${clean(item.path)}.`);
    const stamp = assertSkillEntry(item, canonical.root);
    operations.set(item.id, {
      ...item,
      action,
      linkedClients: localSkillAgents(item).length,
      locations: aliases,
      root: canonical.root,
      stamp,
    });
  }
  return [...operations.values()];
}

export function formatSkillOperation(operation: SkillOperation) {
  return {
    action: operation.action,
    id: operation.id,
    linkedClients: operation.linkedClients,
    name: operation.name,
    path: operation.path,
    scope: operation.scope,
  };
}

export type SkillResult = ReturnType<typeof formatSkillOperation> & {
  status: "changed" | "unchanged" | "preview" | "failed" | "skipped";
  message?: string;
};

function ensureCurrent(operation: SkillOperation) {
  const stamp = assertSkillEntry(operation, operation.root);
  if (
    Object.entries(stamp).some(([key, value]) => operation.stamp[key as keyof EntryStamp] !== value)
  )
    throw new Error("Skill entry changed. Refresh and retry.");
}

export function executeSkillOperations(
  ws: Workspace,
  operations: SkillOperation[],
  options: { dryRun?: boolean; confirmed?: boolean; registry?: SkillRegistry } = {},
): SkillResult[] {
  const provider = options.registry ?? registry;
  const scan = skillInventory(ws);
  const current = new Map(scan.items.map((item) => [item.id, item]));
  const results: SkillResult[] = operations.map((operation) => {
    const row = formatSkillOperation(operation);
    try {
      const item = current.get(operation.id);
      if (!item || item.locked || item.scope !== operation.scope || item.path !== operation.path)
        throw new Error(item?.note || "Skill changed or is read-only. Refresh and retry.");
      ensureCurrent(operation);
      if (operation.action === "remove") {
        if (!isDeepStrictEqual(scan.locations.get(operation.path), operation.locations))
          throw new Error("Linked skill paths changed. Refresh and retry.");
        if (!options.dryRun && !options.confirmed)
          throw new Error("Permanent removal requires confirmation.");
        const removal = previewRemoval(ws, operation, provider);
        if (removal.type === "tracked")
          row.linkedClients = Math.max(
            row.linkedClients,
            removal.agents.filter((id) => id !== "universal").length,
          );
      }
      return {
        ...row,
        status:
          operation.action !== "remove" && operation.enabled === (operation.action === "enable")
            ? "unchanged"
            : "preview",
      };
    } catch (error) {
      return {
        ...row,
        message: error instanceof Error ? clean(error.message) : "Skill validation failed.",
        status: "failed",
      };
    }
  });
  if (results.some(({ status }) => status === "failed")) {
    return results.map((result) =>
      result.status === "failed"
        ? result
        : { ...result, message: "Batch preflight failed.", status: "skipped" },
    );
  }
  if (options.dryRun) return results;
  let stopped = false;
  for (const [index, result] of results.entries()) {
    if (result.status !== "preview") continue;
    if (stopped) {
      result.status = "skipped";
      result.message = "An earlier operation failed.";
      continue;
    }
    const operation = operations[index];
    if (!operation) continue;
    try {
      ensureCurrent(operation);
      if (operation.action === "remove")
        removeSkill(ws, operation, provider, () => ensureCurrent(operation));
      else renameSkillEntry(operation.path, operation.action === "enable");
      result.status = "changed";
    } catch (error) {
      result.status = "failed";
      result.message = error instanceof Error ? clean(error.message) : "Skill change failed.";
      stopped = true;
    }
  }
  return results;
}

export type ScopeOptions = { scope?: string; global?: boolean; project?: boolean };
const scopes: SkillScope[] = ["Project", "User", "System", "Folder"];

export function resolveScope({ scope, global, project }: ScopeOptions) {
  if ([scope !== undefined, !!global, !!project].filter(Boolean).length > 1)
    throw new Error("Choose one of --scope, --global or --project.");
  if (global) return "User";
  if (project) return "Project";
  if (scope === undefined) return undefined;
  const match = scopes.find((value) => value.toLowerCase() === scope.toLowerCase());
  if (!match) throw new Error("Scope must be project, user, folder or system.");
  return match;
}

export function filterSkills<T extends Item>(
  items: T[],
  { scope, filter = "all", search = "" }: { scope?: SkillScope; filter?: string; search?: string },
) {
  if (!["all", "enabled", "disabled"].includes(filter))
    throw new Error("Filter must be all, enabled or disabled.");
  const term = search.toLowerCase();
  return items.filter(
    (item) =>
      (!scope || item.scope === scope) &&
      (filter === "all" || item.enabled === (filter === "enabled")) &&
      (!term ||
        [item.name, item.description, item.path].some((value) =>
          value.toLowerCase().includes(term),
        )),
  );
}
