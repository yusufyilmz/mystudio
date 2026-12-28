import { lstatSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, relative } from "node:path";

import { getSupportedAgents, installSkills, resolveSource, searchSkills } from "skills";

import { clean, inside, type Workspace } from "../dashboard/inventory.ts";
import { externalSkillName, globalAgentRoot } from "./registry.ts";
import {
  lockClaimsFolder,
  type RegistryScope,
  readRegistryLockNames,
  registryFolderName,
  registryLockPath,
} from "./registry-lock.ts";

export type ExternalInstall = {
  source: string;
  skills: string[];
  agents?: string[];
  scope?: RegistryScope;
};
export type ProviderApi = Pick<
  typeof import("skills"),
  "getSupportedAgents" | "resolveSource" | "installSkills" | "searchSkills"
>;

const official: ProviderApi = { getSupportedAgents, installSkills, resolveSource, searchSkills };
const githubSource = /^[a-z0-9][a-z0-9_.-]*\/[a-z0-9][a-z0-9_.-]*(?:@[a-z0-9][a-z0-9_./-]*)?$/i;

function validSource(value: string) {
  if (value.length > 500 || !value || /\s/.test(value)) return false;
  if (githubSource.test(value)) return true;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      !url.port &&
      ["github.com", "gitlab.com", "bitbucket.org"].includes(url.hostname) &&
      /^(?:\/[a-z0-9_.-]+){2,}\/?$/i.test(url.pathname)
    );
  } catch {
    return false;
  }
}

export function providerAgents(api: ProviderApi = official) {
  return api.getSupportedAgents().map((agent) => ({
    global: agent.globalSkillsDir !== null,
    id: agent.id,
    name: agent.name,
  }));
}

export async function searchExternalSkills(
  query: string,
  owner?: string,
  api: ProviderApi = official,
) {
  const keyword = query.trim();
  if (!keyword || keyword.length > 100 || /[\p{Cc}]/u.test(keyword))
    throw new Error("Enter a search term of up to 100 characters.");
  if (owner !== undefined && !/^[a-z0-9][a-z0-9-]{0,38}$/i.test(owner))
    throw new Error("Enter a valid GitHub owner.");
  try {
    const result = await api.searchSkills(keyword, {
      limit: 20,
      owner,
      signal: AbortSignal.timeout(15_000),
    });
    return result.skills.flatMap(({ name, source }) => {
      const suffix = `@${name}`;
      const repository = source.endsWith(suffix) ? source.slice(0, -suffix.length) : "";
      return externalSkillName.test(name) &&
        githubSource.test(repository) &&
        !repository.includes("@")
        ? [{ name, source: repository }]
        : [];
    });
  } catch {
    throw new Error("The Skills registry search failed. Try again or open skills.sh.");
  }
}

function validate(request: ExternalInstall, api: ProviderApi) {
  const { source, scope = "project" } = request;
  if (!validSource(source))
    throw new Error("Provide an owner/repository or a clean HTTPS Git repository URL.");
  if (scope !== "global" && scope !== "project") throw new Error("Select project or user scope.");
  const skills = [...new Set(request.skills)];
  if (
    !skills.length ||
    skills.length > 50 ||
    skills.some((name) => !externalSkillName.test(name) || name.trim() !== name)
  )
    throw new Error("Provide exact skill names without wildcards.");
  const agents = [...new Set(request.agents?.length ? request.agents : ["universal"])];
  const definitions = api.getSupportedAgents();
  for (const id of agents) {
    if (
      !definitions.some((agent) => agent.id === id && (scope !== "global" || agent.globalSkillsDir))
    )
      throw new Error("An agent is unknown or does not support the selected scope.");
  }
  return { agents, scope, skills, source };
}

function checkDestination(base: string, path: string, allowShared: boolean) {
  if (!inside(base, path) || path === base)
    throw new Error("Install destination is outside the selected scope.");
  for (let folder = dirname(path); folder !== base; folder = dirname(folder)) {
    const state = lstatSync(folder, { throwIfNoEntry: false });
    if (!state) continue;
    const shared = join(base, ".agents/skills");
    if (state.isSymbolicLink() && allowShared && realpathSync(folder) === shared) continue;
    if (!state.isDirectory() || realpathSync(folder) !== folder)
      throw new Error("An install directory is linked or unavailable.");
  }
  if (lstatSync(path, { throwIfNoEntry: false }))
    throw new Error(
      "A skill already exists at the install destination, including disabled copies.",
    );
}

function checkDestinations(ws: Workspace, target: ReturnType<typeof validate>, api: ProviderApi) {
  const base = target.scope === "global" ? ws.home : ws.root;
  if (target.scope === "project" && base === ws.home)
    throw new Error("Project and User scope overlap here. Choose a project folder.");
  const definitions = api.getSupportedAgents();
  const lock = registryLockPath(ws, target.scope);
  const lockEntry = lstatSync(lock, { throwIfNoEntry: false });
  if (lockEntry && (!lockEntry.isFile() || realpathSync(lock) !== lock))
    throw new Error("The Skills provider lock file is linked or unavailable.");
  const folders = target.skills.map(registryFolderName);
  if (new Set(folders).size !== folders.length)
    throw new Error("Skill names conflict at the install destination.");
  const locked = readRegistryLockNames(lock);
  if (folders.some((folder) => locked.some((key) => lockClaimsFolder(key, folder))))
    throw new Error("A skill already exists in the provider lock file.");
  for (const name of folders) {
    checkDestination(base, join(base, ".agents/skills", name), false);
    for (const agent of definitions.filter(({ id }) => target.agents.includes(id))) {
      const root =
        target.scope === "project"
          ? join(base, agent.projectSkillsDir)
          : agent.globalSkillsDir && globalAgentRoot(ws, agent.globalSkillsDir);
      if (root) checkDestination(base, join(root, name), true);
    }
  }
}

async function withSource<T>(
  ws: Workspace,
  request: ExternalInstall,
  api: ProviderApi,
  use: (
    details: ReturnType<typeof validate> & { available: string[] },
    source: Awaited<ReturnType<ProviderApi["resolveSource"]>>,
  ) => T | Promise<T>,
) {
  const target = validate(request, api);
  let source: Awaited<ReturnType<ProviderApi["resolveSource"]>>;
  try {
    const [repository, ref] = target.source.split("@", 2);
    if (!repository) throw new Error();
    source = await api.resolveSource(repository, {
      cwd: ws.root,
      ref,
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Error("The Skills provider could not preview this source.");
  }
  try {
    const available = source.skills
      .filter(({ name, duplicates }) => externalSkillName.test(name) && !duplicates?.length)
      .map(({ name }) => name);
    if (target.skills.some((name) => available.filter((entry) => name === entry).length !== 1))
      throw new Error(
        `Select exact, unique skill names. Available: ${available.slice(0, 40).join(", ") || "none"}.`,
      );
    checkDestinations(ws, target, api);
    return await use({ ...target, available }, source);
  } finally {
    await source.dispose();
  }
}

export function previewExternalInstall(ws: Workspace, request: ExternalInstall, api = official) {
  return withSource(ws, request, api, (target) => target);
}

export async function installExternalSkills(
  ws: Workspace,
  request: ExternalInstall,
  api = official,
) {
  if (api === official && ws.home !== realpathSync(homedir()))
    throw new Error("External installation is unavailable for an overridden home.");
  return withSource(ws, request, api, async (target, source) => {
    let result: Awaited<ReturnType<ProviderApi["installSkills"]>>;
    try {
      result = await api.installSkills(source, {
        agents: target.agents,
        cwd: ws.root,
        duplicates: "error",
        gitignore: false,
        mode: "symlink",
        scope: target.scope,
        skills: target.skills,
        symlinks: "reject",
      });
    } catch {
      throw new Error(
        "The Skills provider could not install the selected skills. Refresh before retrying.",
      );
    }
    const root = target.scope === "global" ? ws.home : ws.root;
    return target.skills.flatMap((name) =>
      target.agents.map((agent) => {
        const entry = result.installed.find(
          (row) => row.skill === name && row.agent === agent && row.scope === target.scope,
        );
        if (entry && inside(root, entry.path) && relative(root, entry.path)) {
          const path =
            basename(entry.path) === "SKILL.md" ? entry.path : join(entry.path, "SKILL.md");
          try {
            if (inside(root, realpathSync(path)) && lstatSync(path).isFile())
              return { agent, name, status: "changed" as const };
          } catch {
            /* Provider response did not match a verified installation. */
          }
        }
        const skipped = result.skipped.some((row) => row.skill === name && row.agent === agent);
        return {
          agent,
          name: clean(name),
          status: skipped ? ("skipped" as const) : ("failed" as const),
        };
      }),
    );
  });
}
