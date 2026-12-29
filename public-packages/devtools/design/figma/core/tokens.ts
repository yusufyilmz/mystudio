import {
  aliasId,
  type FigmaBinding,
  type FigmaContext,
  type FigmaSnapshot,
  readFigmaSnapshot,
} from "../../tokens/figma-snapshot-data.ts";
import type { SnapshotNode, SnapshotV1 } from "./snapshot.ts";
import { object } from "./snapshot.ts";

const compareText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function sortedEntries(value: Record<string, unknown> | undefined) {
  return Object.entries(value ?? {}).sort(([a], [b]) => compareText(a, b));
}

function tokenSource(snapshot: SnapshotV1): FigmaSnapshot["source"] {
  const { fileKey, revision, source } = snapshot;
  if (source === "rest") return { fileKey, kind: "versioned", version: revision };
  if (source === "plugin") return { fileKey, kind: "editable", revision };
  return { fileKey, kind: "synthetic", revision };
}

function reviewedMappings(input: unknown, fileKey: string) {
  if (input === undefined) return { exceptions: [], mappings: [] };
  if (
    !object(input) ||
    input.schemaVersion !== 1 ||
    input.fileKey !== fileKey ||
    !Array.isArray(input.mappings) ||
    input.mappings.length > 10_000 ||
    (input.exceptions !== undefined &&
      (!Array.isArray(input.exceptions) || input.exceptions.length > 10_000))
  )
    throw new Error("Provide reviewed token mappings v1 for the captured Figma file.");
  if (!input.mappings.length) throw new Error("The reviewed token mappings file is empty.");
  return { exceptions: input.exceptions ?? [], mappings: input.mappings };
}

function compatible(a: FigmaContext, b: FigmaContext) {
  return Object.entries(a).every(([key, choice]) => !Object.hasOwn(b, key) || b[key] === choice);
}

function validateReviewed(snapshot: FigmaSnapshot) {
  const collections = new Map(
    snapshot.collections.map((collection) => [
      collection.id,
      new Set(collection.modes.map(({ modeId }) => modeId)),
    ]),
  );
  const variables = new Map(snapshot.variables.map((variable) => [variable.id, variable]));
  const byPath = new Map<string, FigmaBinding[]>();
  const byTarget = new Map<string, FigmaBinding[]>();
  for (const binding of snapshot.mappings) {
    const { collectionId, modeId, path, variableId } = binding;
    const variable = variables.get(variableId);
    if (
      !collections.get(collectionId)?.has(modeId) ||
      variable?.variableCollectionId !== collectionId ||
      !Object.hasOwn(variable.valuesByMode, modeId)
    ) {
      throw new Error(`Reviewed mapping for ${path} points to a missing Figma value.`);
    }
    const aliases = byTarget.get(variableId) ?? [];
    const paths = byPath.get(path) ?? [];
    if ([...paths, ...aliases].some((peer) => compatible(peer.context, binding.context))) {
      throw new Error(`Reviewed token mappings overlap for ${path} or variable ${variableId}.`);
    }
    aliases.push(binding);
    paths.push(binding);
    byTarget.set(variableId, aliases);
    byPath.set(path, paths);
  }
  for (const binding of snapshot.mappings) {
    const { context, variableId, path, modeId, collectionId } = binding;
    const ref = aliasId(variables.get(variableId)?.valuesByMode[modeId]);
    if (!ref) continue;
    const targets = (byTarget.get(ref) ?? []).filter((target) =>
      compatible(target.context, context),
    );
    if (
      !targets.length ||
      targets.some((target) => target.collectionId === collectionId && target.modeId !== modeId)
    ) {
      throw new Error(`Reviewed mapping for ${path} has an unresolved or inconsistent alias mode.`);
    }
  }
}

function inspectAliases(
  variables: FigmaSnapshot["variables"],
  defaults: ReadonlyMap<string, string>,
) {
  let aliases = 0;
  let externalAliases = 0;
  const byId = new Map(variables.map((variable) => [variable.id, variable]));
  const edges = new Map<string, string>();
  const valueKey = (id: string, mode: string) => JSON.stringify([id, mode]);
  for (const variable of variables) {
    for (const [mode, value] of Object.entries(variable.valuesByMode)) {
      const id = aliasId(value);
      if (!id) continue;
      aliases++;
      const target = byId.get(id);
      const targetMode =
        target?.variableCollectionId === variable.variableCollectionId
          ? mode
          : target
            ? defaults.get(target.variableCollectionId)
            : undefined;
      if (!target || !targetMode || !Object.hasOwn(target.valuesByMode, targetMode)) {
        externalAliases++;
        continue;
      }
      edges.set(valueKey(variable.id, mode), valueKey(id, targetMode));
    }
  }
  const done = new Set<string>();
  for (const node of edges.keys()) {
    const path = new Set<string>();
    let cursor: string | undefined = node;
    while (cursor && !done.has(cursor)) {
      if (path.has(cursor)) throw new Error(`Variable alias cycle at ${cursor}.`);
      path.add(cursor);
      cursor = edges.get(cursor);
    }
    for (const key of path) done.add(key);
  }
  return { aliases, externalAliases };
}

function linkedStyle(value: unknown): string | undefined {
  return typeof value === "string" && value
    ? value
    : object(value) && typeof value.id === "string"
      ? value.id
      : undefined;
}

function bindingExists(value: unknown, depth = 0): boolean {
  if (depth > 6) return false;
  if (object(value)) {
    if (typeof value.id === "string") return true;
    return Object.values(value).some((entry) => bindingExists(entry, depth + 1));
  }
  return Array.isArray(value) && value.some((entry) => bindingExists(entry, depth + 1));
}

function unboundFields(node: SnapshotNode) {
  const unbound: string[] = [];
  for (const [field, styleKey] of [
    ["fills", "fill"],
    ["strokes", "stroke"],
    ["effects", "effect"],
    ["layoutGrids", "grid"],
  ] as const) {
    const data = field === "effects" ? node.effects : node.properties?.[field];
    if (
      !Array.isArray(data) ||
      bindingExists(node.bindings?.[field]) ||
      linkedStyle(node.styles?.[styleKey])
    )
      continue;
    if (
      data.some(
        (entry) => object(entry) && entry.visible !== false && !bindingExists(entry.boundVariables),
      )
    ) {
      unbound.push(field);
    }
  }
  for (const field of [
    "opacity",
    "cornerRadius",
    "itemSpacing",
    "paddingTop",
    "paddingBottom",
    "paddingLeft",
    "paddingRight",
  ]) {
    if (
      typeof node.properties?.[field] === "number" &&
      node.properties[field] !== 0 &&
      !bindingExists(node.bindings?.[field])
    )
      unbound.push(field);
  }
  return unbound;
}

function inventoryStyles(snapshot: SnapshotV1) {
  const references = new Map<string, { count: number; examples: string[] }>();
  const unbound: { id: string; fields: string[] }[] = [];
  const effects: { id: string; effects: readonly unknown[] }[] = [];
  for (const node of snapshot.nodes) {
    const fieldNames = unboundFields(node);
    if (fieldNames.length) unbound.push({ fields: fieldNames, id: node.id });
    if (node.effects?.length) effects.push({ effects: node.effects, id: node.id });
    const IDs = new Set(Object.values(node.styles ?? {}).map(linkedStyle));
    for (const id of IDs) {
      if (!id) continue;
      const count = references.get(id) ?? { count: 0, examples: [] };
      count.count++;
      if (count.examples.length < 8) count.examples.push(node.id);
      references.set(id, count);
    }
  }
  const records = new Map(sortedEntries(snapshot.resources?.styles));
  for (const id of references.keys()) {
    if (!records.has(id)) records.set(id, undefined);
  }
  const styles = [...records]
    .sort(([a], [b]) => compareText(a, b))
    .map(([id, raw]) => {
      const count = references.get(id);
      const data = object(raw) ? raw : {};
      return {
        data,
        id,
        name: typeof data.name === "string" ? data.name : undefined,
        nodeIds: (count?.examples ?? []).sort(compareText),
        references: count?.count ?? 0,
        type:
          typeof data.styleType === "string"
            ? data.styleType
            : typeof data.type === "string"
              ? data.type
              : "UNKNOWN",
      };
    });
  return { effects, styles, unbound };
}

export function exportVariables(snapshot: SnapshotV1, mappingsInput?: unknown) {
  const reviewed = reviewedMappings(mappingsInput, snapshot.fileKey);
  const warnings: string[] = [];
  if (snapshot.coverage.variables.status !== "complete") {
    warnings.push(snapshot.coverage.variables.reason ?? "Variable coverage is incomplete.");
    if (mappingsInput !== undefined)
      warnings.push(
        "Reviewed mappings need complete variable data. Use a current capture with variable access.",
      );
  }
  if (snapshot.coverage.styles.status !== "complete") {
    warnings.push(snapshot.coverage.styles.reason ?? "Style coverage is incomplete.");
  }

  const collections = sortedEntries(snapshot.resources?.variableCollections).map(([id, raw]) => ({
    ...(object(raw) ? raw : {}),
    id,
  }));
  const variables = sortedEntries(snapshot.resources?.variables).map(([id, raw]) => ({
    ...(object(raw) ? raw : {}),
    id,
  }));
  const defaults = new Map<string, string>();
  for (const collection of collections) {
    const data: Record<string, unknown> = collection;
    if (typeof data.defaultModeId === "string") defaults.set(collection.id, data.defaultModeId);
  }
  const usableMappings =
    snapshot.coverage.variables.status === "complete" && reviewed.mappings.length > 0;
  const valid = readFigmaSnapshot({
    collections,
    exceptions: usableMappings ? reviewed.exceptions : [],
    mappings: usableMappings ? reviewed.mappings : [],
    schemaVersion: 1,
    source: tokenSource(snapshot),
    variables,
  });
  const aliases = inspectAliases(valid.variables, defaults);
  if (aliases.externalAliases) {
    warnings.push(`${aliases.externalAliases} aliases target an unavailable variable or mode.`);
  }
  if (usableMappings) validateReviewed(valid);
  if (!usableMappings)
    warnings.push("DTCG parity is unverified without complete data and reviewed mappings.");

  const inventory = inventoryStyles(snapshot);
  const artifact = {
    ...valid,
    collections,
    coverage: { styles: snapshot.coverage.styles, variables: snapshot.coverage.variables },
    ...inventory,
    variables,
  };
  return {
    artifact,
    items: [
      ...valid.variables.map(({ id, resolvedType, valuesByMode, variableCollectionId }) => ({
        collectionId: variableCollectionId,
        id,
        kind: "variable",
        modes: Object.keys(valuesByMode)
          .sort(compareText)
          .map((modeId) => ({
            aliasId: aliasId(valuesByMode[modeId]),
            modeId,
          })),
        type: resolvedType,
      })),
      ...inventory.styles.map(({ id, name, references, type }) => ({
        id,
        kind: "style",
        name,
        references,
        type,
      })),
      ...inventory.effects.map(({ id, effects }) => ({
        count: effects.length,
        id,
        kind: "effect-layer",
      })),
      ...inventory.unbound.map(({ id, fields }) => ({ fields, id, kind: "unbound-layer" })),
    ],
    summary: {
      ...aliases,
      collections: valid.collections.length,
      effectLayers: inventory.effects.length,
      mappings: valid.mappings.length,
      modes: valid.collections.reduce((sum, { modes }) => sum + modes.length, 0),
      parity: usableMappings ? "ready-for-comparison" : "unverified",
      styles: inventory.styles.length,
      unboundLayers: inventory.unbound.length,
      variables: valid.variables.length,
    },
    warnings,
  };
}
