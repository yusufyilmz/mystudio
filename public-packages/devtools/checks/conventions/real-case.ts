import { type Dirent, readdirSync } from "node:fs";
import { join } from "node:path";

function readDirectory(path: string) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "ENOTDIR") return [];
    throw error;
  }
}

/** One directory listing per scan, with exact spelling preferred over a unique case alias. */
export function createPathIndex(root: string, read = readDirectory) {
  const directories = new Map<
    string,
    {
      entries: Dirent[];
      exact: Map<string, Dirent>;
      folded: Map<string, Dirent | null>;
    }
  >();
  function directory(path: string) {
    const cached = directories.get(path);
    if (cached) return cached;
    const entries = read(join(root, path));
    const exact = new Map(entries.map((entry) => [entry.name, entry]));
    const folded = new Map<string, Dirent | null>();
    for (const entry of entries) {
      const key = entry.name.toLowerCase();
      folded.set(key, folded.has(key) ? null : entry);
    }
    const result = { entries, exact, folded };
    directories.set(path, result);
    return result;
  }

  function exact(file: string): string | undefined {
    if (file === ".") return file;
    let parent = ".";
    const parts = file.split("/");
    for (const [index, part] of parts.entries()) {
      if (!part || part === "." || part === "..") return undefined;
      const listed = directory(parent);
      const entry = listed.exact.get(part) ?? listed.folded.get(part.toLowerCase());
      if (!entry || entry.isSymbolicLink() || (index < parts.length - 1 && !entry.isDirectory()))
        return undefined;
      parent = parent === "." ? entry.name : `${parent}/${entry.name}`;
    }
    return parent;
  }

  return { entries: (path: string) => directory(path).entries, exact };
}

export function exactCasePath(root: string, file: string): string | undefined {
  return createPathIndex(root).exact(file);
}
