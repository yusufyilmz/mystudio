import type { Library } from "./component-mapping.ts";

export function catalogMappings(library: Library) {
  const files = new Map<string, { nodeId: string; symbol: string; kind: "catalog" }[]>();
  for (const [symbol, spec] of Object.entries(library)) {
    for (const [fileKey, ids] of Object.entries(spec.mappings ?? {})) {
      let entries = files.get(fileKey);
      if (!entries) {
        entries = [];
        files.set(fileKey, entries);
      }
      for (const nodeId of ids) entries.push({ kind: "catalog", nodeId, symbol });
    }
  }
  return Object.fromEntries(files);
}
