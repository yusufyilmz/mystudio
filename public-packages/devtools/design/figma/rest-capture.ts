import { setImmediate as yieldTurn } from "node:timers/promises";

import type { figmaClient } from "./api.ts";
import { CaptureBudgetError, FigmaHttpError, PayloadError } from "./api.ts";
import {
  type Coverage,
  hasDirectCoordinates,
  isComponentMaster,
  maxSnapshotNodes,
  normalizeConstraints,
  object,
  type SnapshotNode,
  type SnapshotV1,
  validBounds,
  validId,
  validName,
} from "./core/snapshot.ts";

type Raw = Record<string, unknown> & { id: string; name: string; type: string };
type Entry = {
  node: Raw;
  parent: Raw | null;
  complete: boolean;
  parentKnown: boolean;
  modes?: Record<string, unknown>;
};
type Client = ReturnType<typeof figmaClient>;
type Resources = NonNullable<SnapshotV1["resources"]>;
type Context = {
  geometry?: boolean;
  context?: "siblings";
  maxDepth?: number;
  includeText?: boolean;
};
export type CaptureControls = {
  signal?: AbortSignal;
  progress?: (message: string) => void;
};

const batchSize = 8;
const maxRequests = 128;
const maxNesting = 160;
const complete = { status: "complete" } as const;

export function cancelled(signal?: AbortSignal) {
  if (signal?.aborted) throw new Error("Figma capture cancelled.");
}

function raw(value: unknown): value is Raw {
  return object(value) && validId(value.id) && validId(value.type) && validName(value.name);
}

function childNodes(node: Raw) {
  return Array.isArray(node.children) ? node.children.filter(raw) : [];
}

function checkedVersion(value: unknown, expected?: string) {
  if (
    typeof value !== "string" ||
    !value ||
    value.length > 256 ||
    (expected && value !== expected)
  ) {
    throw new Error("Figma returned an unexpected file version.");
  }
  return value;
}

function provided<T>(value: unknown, check: (entry: unknown) => entry is T) {
  return check(value) ? value : undefined;
}

const boolean = (value: unknown): value is boolean => typeof value === "boolean";
const typeRecord = (value: unknown) => provided(value, object);
const nodeProperties = [
  "componentPropertyReferences",
  "variantProperties",
  "explicitVariableModes",
  "primaryAxisAlignItems",
  "counterAxisAlignItems",
  "layoutWrap",
  "layoutSizingHorizontal",
  "fills",
  "strokes",
  "paddingLeft",
  "paddingRight",
  "paddingTop",
  "paddingBottom",
  "itemSpacing",
  "layoutGrids",
  "style",
  "layoutPositioning",
  "opacity",
  "rotation",
  "sectionContentsHidden",
  "cornerRadius",
  "rectangleCornerRadii",
  "strokeWeight",
] as const;

function componentProperties(value: unknown, includeText?: boolean) {
  if (!object(value)) return undefined;
  if (includeText) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, property]) => {
      if (!object(property) || property.type !== "TEXT") return [key, property];
      const { defaultValue: _default, value: _value, ...withoutText } = property;
      return [key, withoutText];
    }),
  );
}

function matrix(value: unknown): SnapshotNode["transform"] {
  if (
    !Array.isArray(value) ||
    value.length !== 2 ||
    value.some(
      (line) =>
        !Array.isArray(line) ||
        line.length !== 3 ||
        line.some((n) => typeof n !== "number" || !Number.isFinite(n) || Math.abs(n) > 1e9),
    )
  ) {
    return undefined;
  }
  return value as unknown as SnapshotNode["transform"];
}

function nodeBounds(node: Raw, parent: Raw | null, transform: SnapshotNode["transform"]) {
  const size = typeRecord(node.size);
  const local = transform && {
    height: size?.y,
    width: size?.x,
    x: transform[0][2],
    y: transform[1][2],
  };
  if (validBounds(local)) return local;
  // Sections have document bounds in the file response. A parent section
  // defines a translated, unrotated coordinate space.
  if (node.type === "SECTION" && validBounds(node.absoluteBoundingBox) && !node.rotation) {
    if (parent?.type === "CANVAS") return { ...node.absoluteBoundingBox };
    if (parent?.type === "SECTION" && validBounds(parent.absoluteBoundingBox) && !parent.rotation) {
      return {
        ...node.absoluteBoundingBox,
        x: node.absoluteBoundingBox.x - parent.absoluteBoundingBox.x,
        y: node.absoluteBoundingBox.y - parent.absoluteBoundingBox.y,
      };
    }
  }
  return undefined;
}

function normalize(entry: Entry, resources: Resources, includeText?: boolean): SnapshotNode {
  const { node, parent } = entry;
  const component = typeRecord(resources.components?.[node.id]);
  const set = typeRecord(resources.componentSets?.[node.id]);
  const transform = matrix(node.relativeTransform);
  const properties: Record<string, unknown> = {
    absoluteBounds: provided(node.absoluteBoundingBox, validBounds),
    childrenComplete: entry.complete,
    componentProperties: componentProperties(node.componentProperties, includeText),
    componentPropertyDefinitions: componentProperties(
      node.componentPropertyDefinitions,
      includeText,
    ),
    constraints: normalizeConstraints(node.constraints),
    parentKnown: entry.parentKnown && hasDirectCoordinates(parent?.type),
    resolvedVariableModes: entry.modes,
  };
  for (const key of nodeProperties) if (Object.hasOwn(node, key)) properties[key] = node[key];
  return {
    bounds: nodeBounds(node, parent, transform),
    clipsContent: provided(node.clipsContent, boolean),
    componentId: node.type === "INSTANCE" ? provided(node.componentId, validId) : undefined,
    familyId: provided(
      node.type === "COMPONENT"
        ? parent?.type === "COMPONENT_SET"
          ? parent.id
          : component?.componentSetId
        : undefined,
      validId,
    ),
    id: node.id,
    key: isComponentMaster(node.type)
      ? provided(component?.key ?? set?.key ?? node.key, validId)
      : undefined,
    layoutMode: provided(node.layoutMode, validId),
    locked: node.locked === true,
    mask: node.isMask === true,
    name: node.name,
    parentId: parent?.id ?? null,
    published: provided(node.published, boolean),
    remote: provided(node.remote ?? component?.remote ?? set?.remote, boolean),
    transform,
    type: node.type,
    visible: node.visible !== false,
    ...(includeText && typeof node.characters === "string" && node.characters.length <= 100_000
      ? { text: node.characters }
      : {}),
    bindings: typeRecord(node.boundVariables),
    effects: Array.isArray(node.effects) ? node.effects : undefined,
    properties: Object.fromEntries(
      Object.entries(properties).filter(([, value]) => value !== undefined),
    ),
    styles: typeRecord(node.styles),
  };
}

function mergedModes(node: Raw, inherited?: Record<string, unknown>) {
  const explicit = typeRecord(node.explicitVariableModes);
  const resolved = typeRecord(node.resolvedVariableModes);
  return explicit || resolved ? { ...inherited, ...explicit, ...resolved } : inherited;
}

function uniqueRoots(found: Map<string, Entry>, roots: readonly string[]) {
  const wanted = new Set(roots);
  return roots.filter((root) => {
    let cursor = found.get(root)?.parent;
    while (cursor) {
      if (wanted.has(cursor.id)) throw new Error("Figma capture roots cannot contain one another.");
      cursor = found.get(cursor.id)?.parent;
    }
    return found.has(root);
  });
}

function containsRoots(document: Raw, ids: readonly string[]) {
  const wanted = new Set(ids);
  const pending = [document];
  for (let visited = 0; pending.length && wanted.size && visited < maxSnapshotNodes; visited++) {
    const node = pending.pop()!;
    wanted.delete(node.id);
    for (const child of childNodes(node)) pending.push(child);
  }
  return wanted.size === 0;
}

export async function captureRest(
  client: Client,
  requested: readonly string[],
  historicalVersion: string | undefined,
  options: Context,
  controls: CaptureControls,
) {
  const reasons = new Set<string>();
  const entries = new Map<string, Entry>();
  const incomplete = new Set<string>();
  const components = new Map<string, unknown>();
  const sets = new Map<string, unknown>();
  const styles = new Map<string, unknown>();
  let stylesMissing = false;
  let requests = 0;
  let stopped = false;
  let revision = "";
  let roots: string[] = [];

  function addResources(data: Record<string, unknown>) {
    const inventories = [
      ["components", components, ["key", "name", "remote", "componentSetId"]],
      ["componentSets", sets, ["key", "name", "remote"]],
      ["styles", styles, ["key", "name", "remote", "styleType"]],
    ] as const;
    for (const [field, target, keys] of inventories) {
      const provided = data[field];
      if (!object(provided)) {
        if (field === "styles") stylesMissing = true;
        continue;
      }
      for (const [id, resource] of Object.entries(provided)) {
        if (!validId(id) || !object(resource) || target.size >= maxSnapshotNodes) continue;
        target.set(
          id,
          Object.fromEntries(
            keys.flatMap((key) => (Object.hasOwn(resource, key) ? [[key, resource[key]]] : [])),
          ),
        );
      }
    }
  }

  async function fetchNodes(ids: readonly string[], depth?: number) {
    cancelled(controls.signal);
    if (++requests > maxRequests) {
      stopped = true;
      throw new Error("Figma capture reached its request limit. Narrow the scope with --node.");
    }
    const result = await client.readNodes({
      depth,
      geometry: options.geometry,
      ids,
      version: revision,
    });
    checkedVersion(result.version, revision);
    if (!object(result.nodes)) throw new PayloadError("Figma returned a malformed node batch.");
    return result.nodes;
  }

  function recoveredError(error: unknown) {
    cancelled(controls.signal);
    if (
      !(
        error instanceof PayloadError ||
        error instanceof FigmaHttpError ||
        error instanceof CaptureBudgetError ||
        stopped
      )
    )
      throw error;
    if (error instanceof FigmaHttpError || error instanceof CaptureBudgetError) stopped = true;
    reasons.add(error instanceof Error ? error.message : "Figma returned incomplete data.");
  }

  function parseBatchNode(batch: Record<string, unknown>, id: string) {
    const entry = batch[id];
    if (!object(entry) || !raw(entry.document) || entry.document.id !== id) {
      incomplete.add(id);
      reasons.add("The pinned Figma response is missing one or more requested nodes.");
      return undefined;
    }
    addResources(entry);
    return entry.document;
  }

  async function subtrees(
    ids: readonly string[],
    depth?: number,
    ancestors: readonly string[] = [],
  ): Promise<Raw[]> {
    if (!ids.length || stopped) return [];
    if (ancestors.length > maxNesting) {
      for (const id of ids) incomplete.add(id);
      reasons.add("Figma capture reached its nesting limit.");
      return [];
    }
    if (ids.length > batchSize) {
      const documents: Raw[] = [];
      for (let index = 0; index < ids.length && !stopped; index += batchSize) {
        documents.push(...(await subtrees(ids.slice(index, index + batchSize), depth, ancestors)));
      }
      return documents;
    }
    try {
      const batch = await fetchNodes(ids, depth);
      return ids.flatMap((id) => parseBatchNode(batch, id) ?? []);
    } catch (error) {
      cancelled(controls.signal);
      if (!(error instanceof PayloadError) || depth === 1) {
        recoveredError(error);
        return [];
      }
      if (ids.length > 1) {
        const middle = Math.floor(ids.length / 2);
        return [
          ...(await subtrees(ids.slice(0, middle), depth, ancestors)),
          ...(await subtrees(ids.slice(middle), depth, ancestors)),
        ];
      }
      const id = ids[0]!;
      const outline = (await subtrees(ids, 1, ancestors))[0];
      if (!outline) return [];
      const children = childNodes(outline);
      if (!children.length) return [outline];
      controls.progress?.("Reading a large Figma subtree in smaller batches.");
      const lineage = [...ancestors, id];
      const childIds = [...new Set(children.map((child) => child.id))].filter(
        (child) => !lineage.includes(child),
      );
      if (childIds.length !== children.length) {
        incomplete.add(id);
        reasons.add("Figma returned a repeated layer in a subtree.");
      }
      const replacements = await subtrees(
        childIds,
        depth === undefined ? undefined : depth - 1,
        lineage,
      );
      const byId = new Map(replacements.map((node) => [node.id, node]));
      const restored: Raw[] = [];
      const allowed = new Set(childIds);
      for (const child of children) {
        if (!allowed.delete(child.id)) continue;
        const replacement = byId.get(child.id);
        if (!replacement || replacement.type !== child.type) {
          incomplete.add(child.id);
          reasons.add("Figma returned a missing or inconsistent child layer.");
          restored.push(child);
        } else {
          restored.push(replacement);
        }
      }
      return [{ ...outline, children: restored }];
    }
  }

  async function walk(
    documents: readonly Raw[],
    wanted: ReadonlySet<string>,
    parentKnown: boolean,
    replacements?: Map<string, Raw>,
  ) {
    const seen = new Map<string, Entry>();
    const stack = documents
      .map((node) => ({ depth: -1, level: 0, node, parent: null as Entry | null }))
      .reverse();
    let visited = 0;
    while (stack.length) {
      if (++visited % 512 === 0) {
        await yieldTurn();
        cancelled(controls.signal);
      }
      if (visited > maxSnapshotNodes) {
        reasons.add("Figma capture reached its node limit. Narrow the scope with --node.");
        break;
      }
      const next = stack.pop()!;
      const { parent, level } = next;
      const node = replacements?.get(next.node.id) ?? next.node;
      // Preserve the outer root's depth when a redundant selected child is encountered.
      const currentDepth = next.depth >= 0 ? next.depth : wanted.has(node.id) ? 0 : -1;
      const children = childNodes(node);
      const descend = options.maxDepth === undefined || currentDepth < options.maxDepth;
      if (seen.has(node.id)) {
        reasons.add("Figma returned a repeated layer in the document.");
        continue;
      }
      if (
        level > maxNesting ||
        (Array.isArray(node.children) && children.length !== node.children.length)
      ) {
        reasons.add("Figma returned a truncated or malformed child list.");
        incomplete.add(node.id);
      }
      const entry: Entry = {
        complete: currentDepth >= 0 && descend && !incomplete.has(node.id),
        modes: mergedModes(node, parent?.modes),
        node,
        parent: parent?.node ?? null,
        parentKnown: parent !== null || parentKnown,
      };
      seen.set(node.id, entry);
      if (currentDepth >= 0) {
        entries.set(node.id, entry);
        let ancestor = entry.parent;
        while (ancestor && !entries.has(ancestor.id)) {
          const known = seen.get(ancestor.id)!;
          entries.set(ancestor.id, known);
          ancestor = known.parent;
        }
      }
      if (descend && level < maxNesting) {
        for (let index = children.length - 1; index >= 0; index--) {
          stack.push({
            depth: currentDepth < 0 ? -1 : currentDepth + 1,
            level: level + 1,
            node: children[index]!,
            parent: entry,
          });
        }
      } else if (descend && children.length) {
        entry.complete = false;
        reasons.add("Figma capture reached its nesting limit.");
      }
    }
    roots = uniqueRoots(seen, [...wanted]);
    if (roots.length !== wanted.size)
      reasons.add("The pinned Figma response is missing one or more requested roots.");
  }

  cancelled(controls.signal);
  if (!requested.length) {
    const shallow = await client.readFile({ depth: 1, version: historicalVersion });
    revision = checkedVersion(shallow.version, historicalVersion);
    if (!raw(shallow.document)) throw new Error("Figma did not return a valid document outline.");
    const document = shallow.document;
    const pages = childNodes(document);
    if (!Array.isArray(document.children) || document.children.length !== pages.length) {
      reasons.add("The file outline does not include a complete page list.");
    }
    const fetched = await subtrees(pages.map((node) => node.id));
    const byId = new Map(fetched.map((node) => [node.id, node]));
    if (!pages.length) addResources(shallow);
    const children = pages.map((page) => {
      if (!byId.has(page.id)) incomplete.add(page.id);
      return byId.get(page.id) ?? page;
    });
    if (incomplete.size) reasons.add("Some Figma pages or subtrees are missing from the capture.");
    await walk([{ ...document, children }], new Set([document.id]), true);
  } else if (options.maxDepth !== undefined) {
    // Find the selected layers' ancestor paths without loading every
    // descendant of each selected layer. Read the actual layer depth separately.
    let outline: Raw | undefined;
    for (const depth of [2, 4, 8, 16]) {
      const data = await client
        .readFile({
          depth,
          ids: requested,
          version: historicalVersion ?? (revision || undefined),
        })
        .catch((error: unknown) => {
          if (!(error instanceof PayloadError)) throw error;
        });
      if (!data) break;
      revision = checkedVersion(data.version, historicalVersion ?? (revision || undefined));
      if (raw(data.document) && containsRoots(data.document, requested)) {
        addResources(data);
        outline = data.document;
        break;
      }
    }
    if (!revision) {
      const pin = await client.readFile({ depth: 1, version: historicalVersion });
      revision = checkedVersion(pin.version, historicalVersion);
    }
    const documents = await subtrees(requested, options.maxDepth);
    if (outline) {
      await walk(
        [outline],
        new Set(requested),
        true,
        new Map(documents.map((node) => [node.id, node])),
      );
    } else {
      await walk(documents, new Set(requested), false);
    }
  } else {
    try {
      const filtered = await client.readFile({
        geometry: options.geometry,
        ids: requested,
        version: historicalVersion,
      });
      revision = checkedVersion(filtered.version, historicalVersion);
      if (!raw(filtered.document))
        throw new PayloadError("Figma did not return a valid scoped document.");
      addResources(filtered);
      await walk([filtered.document], new Set(requested), true);
    } catch (error) {
      cancelled(controls.signal);
      if (!(error instanceof PayloadError)) throw error;
      // An oversized filtered response may still yield complete selected subtrees.
      const shallow = await client.readFile({
        depth: 1,
        version: historicalVersion ?? (revision || undefined),
      });
      revision = checkedVersion(shallow.version, historicalVersion ?? (revision || undefined));
      const documents = await subtrees(requested, options.maxDepth);
      await walk(documents, new Set(requested), false);
    }
  }

  if (!roots.length)
    throw new Error("No requested Figma roots were captured at the selected version.");
  if (options.context === "siblings") {
    const parents = new Map<string, Set<string>>();
    for (const id of roots) {
      const parent = entries.get(id)?.parent;
      if (!parent || parent.type === "DOCUMENT") continue;
      const direct = parents.get(parent.id) ?? new Set<string>();
      direct.add(id);
      parents.set(parent.id, direct);
      // Fitting a nested category can grow its enclosing page-level section.
      const enclosing = entries.get(parent.id)?.parent;
      if (parent.type === "SECTION" && enclosing?.type === "CANVAS") {
        const outer = parents.get(enclosing.id) ?? new Set<string>();
        outer.add(parent.id);
        parents.set(enclosing.id, outer);
      }
    }
    let contextVerified = roots.every((id) => entries.get(id)?.parentKnown);
    for (const [parentId, requiredChildren] of parents) {
      const parent = entries.get(parentId);
      if (!parent || parent.node.type === "DOCUMENT" || parent.complete) continue;
      const document = (await subtrees([parentId], 1))[0];
      if (!document || !Array.isArray(document.children)) {
        contextVerified = false;
        continue;
      }
      const siblings = childNodes(document);
      const siblingIds = new Set(siblings.map((node) => node.id));
      if (
        siblings.length !== document.children.length ||
        [...requiredChildren].some((id) => !siblingIds.has(id)) ||
        siblingIds.size !== siblings.length ||
        entries.size + siblings.length > maxSnapshotNodes
      ) {
        contextVerified = false;
        continue;
      }
      entries.set(parentId, { ...parent, complete: true, node: document });
      for (const node of siblings) {
        if (!entries.has(node.id))
          entries.set(node.id, {
            complete: false,
            modes: mergedModes(node, parent.modes),
            node,
            parent: document,
            parentKnown: true,
          });
      }
    }
    if (!contextVerified)
      reasons.add("The capture could not verify the selected roots' sibling context.");
  }

  // The actual child order comes from the full subtree or the verified shallow parent read.
  const childrenByParent = new Map<string | null, Entry[]>();
  for (const entry of entries.values()) {
    const key = entry.parent?.id ?? null;
    const siblings = childrenByParent.get(key);
    if (siblings) siblings.push(entry);
    else childrenByParent.set(key, [entry]);
  }
  const resources: Resources = {
    componentSets: Object.fromEntries(sets),
    components: Object.fromEntries(components),
    styles: Object.fromEntries(styles),
  };
  const nodes: SnapshotNode[] = [];
  const pending = (childrenByParent.get(null) ?? []).reverse();
  while (pending.length) {
    if (nodes.length % 512 === 0) {
      await yieldTurn();
      cancelled(controls.signal);
    }
    const entry = pending.pop()!;
    const parent = entry.parent && (entries.get(entry.parent.id)?.node ?? entry.parent);
    nodes.push(normalize({ ...entry, parent }, resources, options.includeText));
    const siblings = childrenByParent.get(entry.node.id);
    if (!siblings) continue;
    const order = new Map(childNodes(entry.node).map((child, index) => [child.id, index]));
    siblings.sort(
      (a, b) =>
        (order.get(b.node.id) ?? Number.POSITIVE_INFINITY) -
        (order.get(a.node.id) ?? Number.POSITIVE_INFINITY),
    );
    for (const child of siblings) pending.push(child);
  }

  const partial = reasons.size
    ? ({ reason: [...reasons].join(" ").slice(0, 1024), status: "partial" } as const)
    : complete;
  const normalizedIds = new Set(
    nodes.filter((node) => node.type === "COMPONENT").map((node) => node.id),
  );
  const unresolved = nodes.some(
    (node) =>
      node.type === "INSTANCE" &&
      (!node.componentId ||
        (!normalizedIds.has(node.componentId) &&
          typeRecord(resources.components?.[node.componentId])?.remote !== true)),
  );
  const usage: Coverage = requested.length
    ? { reason: "The capture does not cover all pages of the local file.", status: "partial" }
    : partial.status === "partial"
      ? partial
      : unresolved
        ? { reason: "One or more instance references could not be resolved.", status: "partial" }
        : complete;
  return {
    coverage: {
      nodes: partial,
      styles:
        stylesMissing ||
        partial.status === "partial" ||
        nodes.some((node) =>
          Object.values(node.styles ?? {}).some((id) => typeof id !== "string" || !styles.has(id)),
        )
          ? ({
              reason: "Some style metadata is unavailable for the captured layers.",
              status: "partial",
            } as const)
          : complete,
      text: options.includeText
        ? partial.status === "partial" ||
          nodes.some((node) => node.type === "TEXT" && node.text === undefined)
          ? ({
              reason: "Some requested design text is unavailable or exceeds the capture limit.",
              status: "partial",
            } as const)
          : complete
        : ({
            reason: "Design text was not requested. Use --include-text for a new capture.",
            status: "unavailable",
          } as const),
      usage,
    },
    nodes,
    resources,
    revision,
    roots,
  };
}
