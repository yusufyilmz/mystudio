import { lstatSync, readlinkSync, realpathSync, rmSync, unlinkSync } from "node:fs";
import { basename, dirname, join } from "node:path";

import { getSupportedAgents } from "skills";

import { inside, inventory, localSkillAgents, type Workspace } from "../dashboard/inventory.ts";
import type { SkillOperation } from "./management.ts";
import {
  canonicalRegistryPath,
  globalAgentRoot,
  registryContext,
  type SkillRegistry,
} from "./registry.ts";
import {
  lockClaimsFolder,
  type RegistryScope,
  readRegistryLockNames,
  registryFolderName,
  registryLockPath,
} from "./registry-lock.ts";

function verifiedAliases(operation: SkillOperation) {
  const folder = dirname(operation.path);
  const aliases = new Map<string, { path: string; link: string; ino: number; dev: number }>();
  for (const location of operation.locations) {
    if (location.folder === folder) continue;
    if (
      location.scope === "System" ||
      !inside(location.root, location.folder) ||
      realpathSync(location.folder) !== folder
    )
      throw new Error("A skill alias changed or is read-only.");
    const parent = realpathSync(dirname(location.folder));
    // A linked skill root exposes the same child without adding an individual symlink.
    if (join(parent, basename(location.folder)) === folder) continue;
    if (
      realpathSync(location.root) !== location.root ||
      parent !== dirname(location.folder) ||
      !lstatSync(location.folder).isSymbolicLink()
    )
      throw new Error("A skill alias is outside an allowed individual skill directory.");
    const stat = lstatSync(location.folder);
    aliases.set(location.folder, {
      dev: stat.dev,
      ino: stat.ino,
      link: readlinkSync(location.folder),
      path: location.folder,
    });
  }
  return [...aliases.values()];
}

function checkProviderTargets(
  ws: Workspace,
  scope: RegistryScope,
  name: string,
  canonical: string,
) {
  const boundary = scope === "global" ? ws.home : ws.root;
  for (const agent of getSupportedAgents()) {
    const dir =
      scope === "global"
        ? agent.globalSkillsDir && globalAgentRoot(ws, agent.globalSkillsDir)
        : join(ws.root, agent.projectSkillsDir);
    if (!dir || !lstatSync(dir, { throwIfNoEntry: false })) continue;
    const root = realpathSync(dir);
    if (!inside(boundary, root))
      throw new Error("A provider skill root points outside the selected scope.");
    const candidate = join(root, name);
    if (candidate === canonical) continue;
    const stat = lstatSync(candidate, { throwIfNoEntry: false });
    if (stat && (!stat.isSymbolicLink() || realpathSync(candidate) !== canonical))
      throw new Error("A provider agent has another copy with the same destination name.");
  }
}

export function previewRemoval(ws: Workspace, operation: SkillOperation, provider: SkillRegistry) {
  const folder = dirname(operation.path);
  const aliases = verifiedAliases(operation);
  const ctx = registryContext(operation, ws);
  if (!ctx) throw new Error("Cannot remove a read-only skill.");
  const { scope } = ctx;
  const keys = readRegistryLockNames(registryLockPath(ctx.ws, scope));
  const lockClaims = keys.filter((key) => lockClaimsFolder(key, basename(folder)));
  let rows: ReturnType<SkillRegistry["list"]>;
  try {
    rows = provider.list(ctx.ws, scope);
  } catch {
    if (keys.length) throw new Error("Cannot verify the skill against the provider lock file.");
    return { aliases, type: "local" as const };
  }
  const exact = rows.filter((row) => canonicalRegistryPath(row, ctx.ws) === operation.path);
  const [record] = exact;
  if (exact.length > 1 || (lockClaims.length && (!record || record.status === "untracked")))
    throw new Error("Cannot verify a unique tracked skill at this path.");
  if (!record || record.status === "untracked") return { aliases, type: "local" as const };

  const base = scope === "global" ? ctx.ws.home : ctx.ws.root;
  const canonical = join(base, ".agents/skills", registryFolderName(record.name));
  if (
    canonical !== folder ||
    !/^[a-z0-9][a-z0-9._-]{0,127}$/i.test(record.name) ||
    lockClaims.length !== 1 ||
    lockClaims[0] !== record.name ||
    (record.status === "missing" && operation.enabled) ||
    rows.some((row) => row !== record && row.name === record.name)
  ) {
    throw new Error("Cannot verify the provider's exact canonical removal target.");
  }

  checkProviderTargets(ctx.ws, scope, registryFolderName(record.name), canonical);
  return {
    agents: [
      ...new Set([
        "universal",
        ...record.agents.map(({ id }) => id),
        ...localSkillAgents(operation).map(({ id }) => id),
      ]),
    ],
    aliases,
    name: record.name,
    scope,
    type: "tracked" as const,
    ws: ctx.ws,
  };
}

function unlinkVerifiedAlias(alias: ReturnType<typeof verifiedAliases>[number]) {
  const stat = lstatSync(alias.path, { throwIfNoEntry: false });
  if (!stat) return;
  if (
    !stat.isSymbolicLink() ||
    stat.ino !== alias.ino ||
    stat.dev !== alias.dev ||
    realpathSync(dirname(alias.path)) !== dirname(alias.path) ||
    readlinkSync(alias.path) !== alias.link
  )
    throw new Error("A linked copy changed. Refresh and retry.");
  unlinkSync(alias.path);
}

export function removeSkill(
  ws: Workspace,
  operation: SkillOperation,
  provider: SkillRegistry,
  revalidate: () => void,
) {
  const preview = previewRemoval(ws, operation, provider);
  revalidate();
  if (preview.type === "tracked") {
    provider.remove(preview.ws, preview.scope, preview.name, preview.agents);
    if (lstatSync(dirname(operation.path), { throwIfNoEntry: false }))
      throw new Error("The Skills provider left the canonical skill in place.");
    if (readRegistryLockNames(registryLockPath(preview.ws, preview.scope)).includes(preview.name))
      throw new Error("The Skills provider left a lock entry in place.");
    for (const alias of preview.aliases) unlinkVerifiedAlias(alias);
  } else {
    for (const alias of preview.aliases) {
      if (realpathSync(alias.path) !== dirname(operation.path))
        throw new Error("A skill alias changed. Refresh and retry.");
      unlinkVerifiedAlias(alias);
    }
    revalidate();
    rmSync(dirname(operation.path), { recursive: true });
  }
  if (inventory("skills", ws).some((item) => item.path === operation.path))
    throw new Error("The skill is still present. Refresh the inventory.");
}
