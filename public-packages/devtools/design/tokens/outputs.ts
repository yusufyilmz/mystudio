import {
  copyFileSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, join, resolve } from "node:path";

function stat(file: string) {
  try {
    return lstatSync(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return undefined;
  }
}

function inspectOutput(out: string, names: Iterable<string>, protectedFiles: Iterable<string>) {
  const directory = resolve(out);
  const existing = stat(directory);
  if (existing && !existing.isDirectory())
    throw new Error(`Output directory must be a regular directory: ${out}.`);
  const root = existing ? realpathSync(directory) : directory;
  const blocked = new Set([...protectedFiles].map((file) => realpathSync(file)));
  const paths = new Map<string, { name: string; path: string; exists: boolean }>();
  for (const name of names) {
    if (!name || name === "." || name === ".." || basename(name) !== name || /[\\/]/.test(name)) {
      throw new Error(`Invalid generated file name "${name}".`);
    }
    const path = join(root, name);
    const current = stat(path);
    if (current && !current.isFile())
      throw new Error(`Generated path is not a regular file: ${path}.`);
    if (current && blocked.has(realpathSync(path)))
      throw new Error(`Generated output would overwrite input: ${path}.`);
    paths.set(name, { exists: Boolean(current), name, path });
  }
  return { paths, root };
}

/** Compare without creating a directory. Only explicitly named files are managed. */
export function writeOutputs(
  out: string,
  files: ReadonlyMap<string, string>,
  options: { check?: boolean; protectedFiles?: Iterable<string> } = {},
) {
  const { root, paths } = inspectOutput(out, files.keys(), options.protectedFiles ?? []);
  const changed = [...paths.values()].filter(
    ({ exists, name, path }) => !exists || readFileSync(path, "utf8") !== files.get(name),
  );
  if (options.check || !changed.length) return changed.map(({ name }) => name);

  mkdirSync(root, { recursive: true });
  const stage = mkdtempSync(join(realpathSync(root), ".tokens-"));
  const backup = join(stage, "backup");
  const pending = join(stage, "pending");
  const installed: typeof changed = [];
  let keepStage = false;
  try {
    mkdirSync(backup);
    mkdirSync(pending);
    for (const { exists, name, path } of changed) {
      if (exists) copyFileSync(path, join(backup, name));
      writeFileSync(join(pending, name), files.get(name) ?? "", { flag: "wx" });
    }
    for (const item of changed) {
      renameSync(join(pending, item.name), item.path);
      installed.push(item);
    }
  } catch (error) {
    try {
      for (const { exists, name, path } of installed.reverse()) {
        if (exists) renameSync(join(backup, name), path);
        else rmSync(path, { force: true });
      }
    } catch (rollbackError) {
      keepStage = true;
      throw new AggregateError(
        [error, rollbackError],
        `Unable to restore all outputs. Backups remain in ${backup}.`,
      );
    }
    throw error;
  } finally {
    if (!keepStage) rmSync(stage, { force: true, recursive: true });
  }
  return changed.map(({ name }) => name);
}
