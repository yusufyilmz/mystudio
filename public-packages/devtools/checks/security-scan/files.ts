import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, sep } from "node:path";

import { projectPath } from "../../shared/repository/project.ts";
import type { SecuritySettings } from "../../shared/settings.ts";
import { checkFilePolicy } from "./policy.ts";
import { type Finding, inspectFile } from "./rules.ts";

export type Selection = { affected?: boolean; base?: string; scope?: string[] };

function git(root: string, ...args: string[]) {
  return execFileSync("git", ["-c", "core.fsmonitor=false", ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, GIT_NO_LAZY_FETCH: "1" },
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function selectedFiles(root: string, options: Selection) {
  const scopes = options.scope?.map((scope) => {
    const path = projectPath(root, scope);
    const info = lstatSync(path);
    if (!info.isDirectory() && !info.isFile()) throw new Error("Invalid scope");
    return relative(root, path).split(sep).join("/");
  });
  const untracked = git(root, "ls-files", "-z", "--others", "--exclude-standard");
  let tracked: string;
  if (options.affected || options.base !== undefined) {
    const base = git(
      root,
      "rev-parse",
      "--verify",
      "--end-of-options",
      `${options.base ?? "HEAD"}^{commit}`,
    ).trim();
    tracked = git(
      root,
      "diff",
      "--relative",
      "--no-ext-diff",
      "--no-textconv",
      "--no-renames",
      "--name-only",
      "--diff-filter=ACMT",
      "-z",
      "--merge-base",
      base,
      "--",
    );
  } else {
    tracked = git(root, "ls-files", "-z", "--cached");
  }
  return [...new Set((tracked + untracked).split("\0"))]
    .filter(
      (file) =>
        file &&
        (!scopes ||
          scopes.some((scope) => !scope || file === scope || file.startsWith(`${scope}/`))),
    )
    .sort();
}

export function scanFiles(root: string, options: Selection, policy: SecuritySettings) {
  const inputs: string[] = [];
  const findings: Finding[] = [];
  const problems: string[] = [];
  let checked = 0;
  let skipped = 0;
  const files = selectedFiles(root, options);
  for (const file of files) {
    try {
      // Git can still list paths under a directory replaced locally by a symlink.
      const path = join(projectPath(root, dirname(file)), basename(file));
      const info = lstatSync(path, { throwIfNoEntry: false });
      if (!info?.isFile()) {
        skipped++;
        continue;
      }
      checkFilePolicy(file, policy, findings);
      if (info.size > 5 * 1024 * 1024) {
        problems.push(`File exceeds the 5 MiB limit: ${file}`);
        continue;
      }
      const data = readFileSync(path);
      if (data.includes(0)) {
        skipped++;
        continue;
      }
      inputs.push(file);
      inspectFile(file, data.toString("utf8"), findings, policy);
      checked++;
    } catch {
      problems.push(`Could not read or parse: ${file}`);
    }
  }
  return { checked, findings, inputs, problems, skipped };
}
