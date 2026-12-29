import fs from "node:fs";
import path from "node:path";

import { rewriteSource } from "./rewrite.ts";

export interface RenamePlan {
  edits: { file: string; next: string }[];
  renames: { destination: string; directory: string; nextName: string }[];
}

const SKIP_DIRS = new Set([
  ".git",
  ".next",
  ".turbo",
  "coverage",
  "dist",
  "node_modules",
  "playwright-report",
]);

const TEXT_EXTENSIONS = new Set([
  ".cjs",
  ".css",
  ".js",
  ".jsx",
  ".md",
  ".mdx",
  ".mjs",
  ".ts",
  ".tsx",
]);

function toKebab(name: string) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

function walkDirectories(root: string) {
  const found: string[] = [];
  function visit(directory: string) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (!entry.isDirectory() || SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(directory, entry.name);
      found.push(full);
      visit(full);
    }
  }
  visit(root);
  return found;
}

function walkFiles(root: string) {
  const found: string[] = [];
  function visit(directory: string) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        visit(full);
      } else if (entry.isFile() && TEXT_EXTENSIONS.has(path.extname(entry.name))) {
        found.push(full);
      }
    }
  }
  visit(root);
  return found;
}

function planRenames(directories: string[]) {
  const plans: RenamePlan["renames"] = [];
  const taken = new Map(directories.map((directory) => [directory.toLowerCase(), directory]));

  for (const directory of directories) {
    const currentName = path.basename(directory);
    const nextName = toKebab(currentName);
    if (currentName === nextName) continue;

    const parent = path.dirname(directory);
    const destination = path.join(parent, nextName);
    const occupied = fs.lstatSync(destination, { throwIfNoEntry: false });
    if (
      occupied &&
      (!occupied.isDirectory() || fs.realpathSync(destination) !== fs.realpathSync(directory))
    ) {
      throw new Error(`Kebab-case collision: ${destination} already exists`);
    }
    const key = destination.toLowerCase();
    const previous = taken.get(key);
    if (previous && previous !== directory) {
      throw new Error(
        `Kebab-case collision: ${previous} and ${directory} both become ${destination}`,
      );
    }
    taken.set(key, directory);
    plans.push({ destination, directory, nextName });
  }

  plans.sort((left, right) => right.directory.length - left.directory.length);
  return plans;
}

function rootPathPrefixes(root: string, search: string) {
  const relative = path.relative(search, root).split(path.sep).join("/");
  const prefixes = [relative];
  const workspaceIndex = relative.search(/\b(?:public-packages|packages|shared)\//);
  if (workspaceIndex > 0) prefixes.push(relative.slice(workspaceIndex));
  return prefixes.filter(Boolean).sort((left, right) => right.length - left.length);
}

export function buildRenamePlan(root: string, search: string, entryFile: string): RenamePlan {
  if (!fs.existsSync(root)) {
    throw new Error(`Root does not exist: ${root}`);
  }

  const renames = planRenames(walkDirectories(root));
  const context = {
    prefixes: rootPathPrefixes(root, search),
    relativeNames: new Map(
      renames.map((rename) => [path.relative(root, rename.directory), rename.nextName]),
    ),
    renamedDirectories: new Map(renames.map((rename) => [rename.directory, rename.nextName])),
  };
  const files = walkFiles(search).filter((file) => file !== entryFile);
  const edits: RenamePlan["edits"] = [];

  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    const next = rewriteSource(source, file, context);
    if (next != null) edits.push({ file, next });
  }

  return { edits, renames };
}
