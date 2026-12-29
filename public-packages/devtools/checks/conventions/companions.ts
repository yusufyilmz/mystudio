import { basename, dirname } from "node:path";

export const sourceExtension = /\.(?:tsx?|jsx?|mts|cts)$/;
const companion =
  /\.(test|spec|stories|figma|fixtures|fixture|types|examples)(?:\.(?:helpers|batch))?$/;

export function companionParts(file: string) {
  const name = basename(file).replace(sourceExtension, "");
  const role = name.match(companion)?.[1];
  if (!role) return undefined;
  const stem = name.replace(companion, "");
  const [owner = "", ...qualifiers] = stem.split(".");
  return { owner, qualifiers, role, stem };
}

function key(file: string, stem: string) {
  return `${dirname(file)}/${stem}`;
}

function normalized(stem: string) {
  return stem.replace(/[-_]/g, "").toLowerCase();
}

/** Find companions in their own directory. Prefer a unique exact owner over spelling variants. */
export function indexCompanions(files: Iterable<string>) {
  const stems = new Map<string, string[]>();
  const variants = new Map<string, string[]>();
  const companions = new Map<string, string[]>();
  function add(map: Map<string, string[]>, id: string, file: string) {
    const values = map.get(id);
    if (values) values.push(file);
    else map.set(id, [file]);
  }
  for (const file of files) {
    if (!sourceExtension.test(file) || file.endsWith(".d.ts")) continue;
    const parts = companionParts(file);
    if (parts) {
      add(companions, dirname(file), file);
      continue;
    }
    const stem = basename(file).replace(sourceExtension, "");
    add(stems, key(file, stem), file);
    add(variants, key(file, normalized(stem)), file);
  }
  function owners(file: string) {
    const parts = companionParts(file);
    if (!parts) return [];
    const names = [
      parts.stem,
      ...parts.qualifiers
        .map((_, index) => [parts.owner, ...parts.qualifiers.slice(0, index)].join("."))
        .reverse(),
    ];
    for (const name of names) {
      const exact = stems.get(key(file, name));
      if (exact) return exact;
    }
    for (const name of names) {
      const similar = variants.get(key(file, normalized(name)));
      if (similar) return similar;
    }
    return [];
  }
  return {
    dependents(file: string) {
      return (companions.get(dirname(file)) ?? []).filter((candidate) =>
        owners(candidate).includes(file),
      );
    },
    owners,
  };
}

export type CompanionIndex = ReturnType<typeof indexCompanions>;
