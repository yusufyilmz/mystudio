import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import type { Workspace } from "../dashboard/inventory.ts";

export type RegistryScope = "global" | "project";

export function plainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function registryLockPath(ws: Workspace, scope: RegistryScope) {
  if (scope === "project") return join(ws.root, "skills-lock.json");
  const home = realpathSync(homedir());
  if (ws.home !== home) return join(ws.home, ".local/state/skills/.skill-lock.json");
  return process.env.XDG_STATE_HOME
    ? join(process.env.XDG_STATE_HOME, "skills/.skill-lock.json")
    : join(home, ".agents/.skill-lock.json");
}

export function readRegistryLockNames(file: string) {
  const stat = lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return [];
  try {
    if (!stat.isFile() || realpathSync(file) !== file) throw new Error();
    const data: unknown = JSON.parse(readFileSync(file, "utf8"));
    if (!plainObject(data) || !plainObject(data.skills)) throw new Error();
    return Object.keys(data.skills);
  } catch {
    throw new Error("Cannot verify the Skills provider lock file.");
  }
}

// Match the pinned provider's ASCII destination rules for verified lock keys.
export function registryFolderName(name: string) {
  return name
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^a-z0-9._]+/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "")
    .slice(0, 255);
}

export function lockClaimsFolder(key: string, folder: string) {
  return key === folder || registryFolderName(key) === folder.toLowerCase();
}
