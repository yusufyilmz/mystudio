import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

export { type ChangeRules, changedPaths, classifyChanges } from "./changes.ts";

export function isGuide(path: string) {
  return path === "README.md" || /^docs\/.*\.md$/.test(path);
}

/** Include committed, staged, unstaged and untracked paths. Missing history means full coverage. */
export function localChanges(cwd: string, upstream = "origin/main") {
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  try {
    const base = git("merge-base", "--", upstream, "HEAD").trim();
    return [
      ...git("diff", "--name-only", "--no-renames", "-z", base, "--").split("\0"),
      ...git("ls-files", "-z", "--others", "--exclude-standard").split("\0"),
    ].filter(Boolean);
  } catch {
    return [];
  }
}

type JourneyRules = {
  groups: Readonly<Record<string, readonly string[]>>;
  feature: RegExp;
  spec: RegExp;
  specName?: (name: string) => string;
  specPath?: (name: string) => string;
};

/** Return sorted identifiers, or an empty list to run everything on any ambiguous change. */
export function affectedJourneys(
  paths: readonly string[],
  rules: JourneyRules,
  exists: (path: string) => boolean = existsSync,
) {
  const selected = new Set<string>();
  for (const path of paths) {
    if (isGuide(path)) continue;
    const spec = rules.spec.exec(path)?.[1];
    if (spec) {
      if (!exists(path) || !/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(spec)) return [];
      selected.add(rules.specName?.(spec) ?? spec);
      continue;
    }
    const feature = rules.feature.exec(path)?.[1];
    if (!feature || !Object.hasOwn(rules.groups, feature)) return [];
    const group = rules.groups[feature];
    if (!group?.length) return [];
    for (const name of group) selected.add(name);
  }
  const names = [...selected].sort();
  const file = rules.specPath;
  if (file && !names.every((name) => exists(file(name)))) return [];
  return names;
}
