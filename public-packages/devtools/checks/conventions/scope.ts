import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";

import { pullRequestBase } from "../../repository/pr/base.ts";
import { isSourceDirectory, sourceFiles } from "../../shared/filesystem/source-files.ts";
import { projectPath } from "../../shared/repository/project.ts";
import type { createPathIndex } from "./real-case.ts";

export function inScope(file: string, path: string): boolean {
  return path === "." || file === path || file.startsWith(`${path}/`);
}

export function isConventionConfig(file: string): boolean {
  return (
    file === "repo-cli.json" ||
    file === "pnpm-workspace.yaml" ||
    /^(?:package\.json|[jt]sconfig[^/]*\.jsonc?)$/.test(basename(file))
  );
}

export function normalizeScope(root: string, input: string) {
  return relative(root, projectPath(root, input)) || ".";
}

function git(root: string, ...args: string[]) {
  return execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"],
  });
}

function branchPoint(root: string, base: string) {
  const { ref } = pullRequestBase(base);
  try {
    return git(root, "merge-base", "HEAD", ref).trim();
  } catch {
    throw new Error(`No merge base with ${ref}. Fetch it with its history, then run again.`);
  }
}

export function changedPaths(
  root: string,
  index: ReturnType<typeof createPathIndex>,
  base?: string,
) {
  if (!existsSync(join(root, ".git")))
    throw new Error("--changed requires a Git checkout at the selected root.");
  const since = base ? branchPoint(root, base) : "HEAD";
  const paths = new Set(
    [
      git(root, "diff", "--name-only", "--no-renames", "-z", since, "--"),
      git(root, "diff", "--cached", "--name-only", "--no-renames", "-z", since, "--"),
      git(root, "ls-files", "--others", "--exclude-standard", "-z", "--"),
    ]
      .flatMap((output) => output.split("\0"))
      .filter(Boolean),
  );
  return {
    all: [...paths].some(isConventionConfig),
    existing: new Set([...paths].flatMap((file) => index.exact(file) ?? [])),
    removed: new Set([...paths].filter((file) => index.exact(file) !== file)),
  };
}

export function siblingFiles(path: string, index: ReturnType<typeof createPathIndex>) {
  const folder = dirname(path);
  return index
    .entries(folder)
    .filter((entry) => entry.isFile())
    .map((entry) => (folder === "." ? entry.name : `${folder}/${entry.name}`));
}

function unpackedFiles(path: string, index: ReturnType<typeof createPathIndex>): string[] {
  return index.entries(path).flatMap((entry) => {
    const file = path === "." ? entry.name : `${path}/${entry.name}`;
    if (entry.isFile()) return [file];
    return entry.isDirectory() && isSourceDirectory(entry.name) ? unpackedFiles(file, index) : [];
  });
}

export function listScope(root: string, path: string, index: ReturnType<typeof createPathIndex>) {
  const diskPath = index.exact(path) ?? path;
  // A file check needs only its direct siblings for companion ownership.
  if (!statSync(projectPath(root, diskPath), { throwIfNoEntry: false })?.isDirectory())
    return siblingFiles(diskPath, index);
  if (!existsSync(join(root, ".git"))) return unpackedFiles(diskPath, index);
  return sourceFiles(root, [diskPath], true).flatMap((file) => index.exact(file) ?? []);
}
