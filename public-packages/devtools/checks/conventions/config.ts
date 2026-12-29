import { readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { workspacePackageDirs } from "../../shared/repository/repository.ts";
import { compileIgnore, type IgnoreMatch } from "./ignore.ts";
import { type Rule, ruleNames, rules, type Severity } from "./rules.ts";
import { inScope } from "./scope.ts";

const levels = ["off", "info", "warning", "error"] as const satisfies readonly ("off" | Severity)[];
export type RuleLevel = (typeof levels)[number];
export type RuleMap = Partial<Record<Rule, RuleLevel>>;
type IgnoreMap = Partial<Record<Rule, string[]>>;
type RuleSettings = { rules?: RuleMap; ignore?: IgnoreMap };
export type ConventionsConfig = RuleSettings & { packages?: Record<string, RuleSettings> };
export type EffectiveRule = {
  level: RuleLevel;
  source: "builtin" | "project" | "package";
  packageName?: string;
  ignoredBy: IgnoreMatch[];
};

function object(value: unknown, key: string, allowed?: string[]) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error(`${key} must be an object`);
  const result = value as Record<string, unknown>;
  for (const field of Object.keys(result)) {
    if (allowed && !allowed.includes(field))
      throw new Error(`${key}.${field} is unknown. Allowed keys: ${allowed.join(", ")}`);
  }
  return result;
}

function readRules(value: unknown, key: string): RuleMap {
  return Object.fromEntries(
    Object.entries(value === undefined ? {} : object(value, key, ruleNames)).map(([id, level]) => {
      if (!levels.some((allowed) => allowed === level))
        throw new Error(`${key}.${id} must be one of: ${levels.join(", ")}`);
      return [id, level];
    }),
  );
}

function readIgnores(value: unknown, key: string) {
  return new Map(
    Object.entries(value === undefined ? {} : object(value, key, ruleNames)).map(
      ([id, entries]) => {
        if (!Array.isArray(entries))
          throw new Error(`${key}.${id} must be an array of path patterns`);
        return [id, entries.map((entry, index) => compileIgnore(entry, `${key}.${id}[${index}]`))];
      },
    ),
  );
}

function readScope(config: Record<string, unknown>, key: string) {
  return {
    ignore: readIgnores(config.ignore, `${key}.ignore`),
    rules: readRules(config.rules, `${key}.rules`),
  };
}

export function resolveConventionRules(root: string, value: unknown, discoverOwners = false) {
  const config =
    value === undefined ? {} : object(value, "conventions", ["rules", "ignore", "packages"]);
  const project = readScope(config, "conventions");
  const entries =
    config.packages === undefined ? {} : object(config.packages, "conventions.packages");
  const packages = new Map(
    Object.entries(entries).map(([name, value]) => {
      const key = `conventions.packages[${JSON.stringify(name)}]`;
      return [name, readScope(object(value, key, ["rules", "ignore"]), key)];
    }),
  );
  const owners =
    discoverOwners || packages.size > 0
      ? workspacePackageDirs(root)
          .map((dir) => ({
            name: (JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { name?: string })
              .name,
            path: relative(root, dir),
          }))
          .filter(({ path }) => path !== "")
          .sort((a, b) => b.path.length - a.path.length)
      : [];
  for (const name of packages.keys()) {
    const matches = owners.filter((owner) => owner.name === name).length;
    if (matches !== 1)
      throw new Error(
        `conventions.packages[${JSON.stringify(name)}] must match exactly one workspace name (${matches} matches)`,
      );
  }
  const ownerCache = new Map<string, (typeof owners)[number] | undefined>();
  const ownerFor = (file: string) => {
    if (!ownerCache.has(file))
      ownerCache.set(
        file,
        owners.find(({ path }) => inScope(file, path)),
      );
    return ownerCache.get(file);
  };
  const policyFor = (packageName?: string) =>
    Object.fromEntries(
      ruleNames.map((id) => {
        const packageLevel = packageName && packages.get(packageName)?.rules[id];
        const setting: EffectiveRule = packageLevel
          ? { ignoredBy: [], level: packageLevel, packageName, source: "package" }
          : {
              ignoredBy: [],
              level: project.rules[id] ?? rules[id].severity,
              packageName,
              source: project.rules[id] ? "project" : "builtin",
            };
        return [id, setting];
      }),
    ) as Record<Rule, EffectiveRule>;
  const defaults = policyFor();
  const effective = new Map(
    owners.flatMap(({ name }) => (name ? [[name, policyFor(name)] as const] : [])),
  );

  function ignores(file: string, id: Rule, applicable = false): IgnoreMatch[] {
    const owner = ownerFor(file);
    const projectMatches = (project.ignore.get(id) ?? [])
      .filter(({ matches }) => applicable || matches(file))
      .map(({ pattern }): IgnoreMatch => ({ base: ".", pattern, scope: "project" }));
    const workspace = owner?.name ? packages.get(owner.name) : undefined;
    if (!owner || !workspace) return projectMatches;
    const local = file.slice(owner.path.length + 1);
    return [
      ...projectMatches,
      ...(workspace.ignore.get(id) ?? [])
        .filter(({ matches }) => applicable || matches(local))
        .map(({ pattern }): IgnoreMatch => ({ base: owner.path, pattern, scope: "package" })),
    ];
  }

  return {
    ignores,
    manifests: owners.map(({ path }) => `${path}/package.json`),
    overrides(id: Rule) {
      return owners
        .filter(
          ({ name }) =>
            name &&
            (packages.get(name)?.rules[id] !== undefined || packages.get(name)?.ignore.has(id)),
        )
        .map(({ path, name }) => ({
          path,
          ...effective.get(name ?? "")?.[id],
          patterns: ignores(path, id, true),
        }));
    },
    resolve(file: string, rule: Rule): EffectiveRule {
      const name = ownerFor(file)?.name;
      const setting = (name ? effective.get(name) : defaults)?.[rule] ?? defaults[rule];
      const ignoredBy = ignores(file, rule);
      return ignoredBy.length ? { ...setting, ignoredBy } : setting;
    },
    workspaceIdentity: JSON.stringify(owners),
  };
}

export type ConventionPolicy = ReturnType<typeof resolveConventionRules>;
