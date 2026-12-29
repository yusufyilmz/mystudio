export type Coverage = {
  status: "complete" | "partial" | "unavailable";
  reason?: string;
};
export type SnapshotCoverage = Record<
  "nodes" | "usage" | "variables" | "styles" | "text",
  Coverage
>;
export type Bounds = { x: number; y: number; width: number; height: number };
export type SnapshotNode = {
  id: string;
  parentId: string | null;
  type: string;
  name: string;
  bounds?: Bounds;
  transform?: readonly [readonly [number, number, number], readonly [number, number, number]];
  visible?: boolean;
  locked?: boolean;
  remote?: boolean;
  published?: boolean;
  archived?: boolean;
  mask?: boolean;
  clipsContent?: boolean;
  layoutMode?: string;
  componentId?: string;
  familyId?: string;
  key?: string;
  labelFor?: string;
  text?: string;
  properties?: Record<string, unknown>;
  bindings?: Record<string, unknown>;
  styles?: Record<string, unknown>;
  effects?: readonly unknown[];
};
export type SnapshotV1 = {
  schemaVersion: 1;
  fileKey: string;
  source: "rest" | "plugin" | "fixture";
  revision: string;
  historical?: boolean;
  scope: "file" | "page" | "selection";
  roots: readonly string[];
  nodes: readonly SnapshotNode[];
  coverage: SnapshotCoverage;
  resources?: {
    components?: Record<string, unknown>;
    componentSets?: Record<string, unknown>;
    variables?: Record<string, unknown>;
    variableCollections?: Record<string, unknown>;
    styles?: Record<string, unknown>;
    codeMappings?: Record<string, unknown>;
  };
};

export const maxSnapshotNodes = 50_000;
export const fileKeyPattern = /^[A-Za-z0-9]{1,128}$/;
const idPattern = /^[A-Za-z0-9_:;.-]{1,256}$/;

export function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export const isComponentMaster = (type: string) => type === "COMPONENT" || type === "COMPONENT_SET";

export const hasDirectCoordinates = (parentType: string | undefined) =>
  parentType !== "GROUP" && parentType !== "BOOLEAN_OPERATION" && parentType !== "TRANSFORM_GROUP";

const horizontalConstraints = { LEFT: "MIN", LEFT_RIGHT: "STRETCH", RIGHT: "MAX" };
const verticalConstraints = { BOTTOM: "MAX", TOP: "MIN", TOP_BOTTOM: "STRETCH" };

function normalizeConstraint(value: unknown, aliases: Readonly<Record<string, string>>) {
  if (typeof value !== "string") return;
  return Object.hasOwn(aliases, value) ? aliases[value] : value;
}

export function normalizeConstraints(value: unknown) {
  if (!object(value)) return;
  return {
    horizontal: normalizeConstraint(value.horizontal, horizontalConstraints),
    vertical: normalizeConstraint(value.vertical, verticalConstraints),
  };
}

export function validId(value: unknown): value is string {
  return typeof value === "string" && idPattern.test(value);
}

const number = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= 1e9;

export function validBounds(value: unknown): value is Bounds {
  return (
    object(value) &&
    number(value.x) &&
    number(value.y) &&
    typeof value.width === "number" &&
    number(value.width) &&
    value.width >= 0 &&
    typeof value.height === "number" &&
    number(value.height) &&
    value.height >= 0
  );
}

export function validName(value: unknown): value is string {
  return typeof value === "string" && value.length <= 2048;
}

const coverageKeys = ["nodes", "usage", "variables", "styles", "text"] as const;

function coverageEntry(value: unknown): value is Coverage {
  return (
    object(value) &&
    (value.status === "complete" ||
      ((value.status === "partial" || value.status === "unavailable") &&
        typeof value.reason === "string" &&
        value.reason.length > 0 &&
        value.reason.length <= 1024))
  );
}

function validNode(node: unknown): node is SnapshotNode {
  if (
    !object(node) ||
    !validId(node.id) ||
    (node.parentId !== null && !validId(node.parentId)) ||
    !validId(node.type) ||
    !validName(node.name) ||
    (node.bounds !== undefined && !validBounds(node.bounds))
  )
    return false;
  const transform = node.transform;
  return (
    (transform === undefined ||
      (Array.isArray(transform) &&
        transform.length === 2 &&
        transform.every((row) => Array.isArray(row) && row.length === 3 && row.every(number)))) &&
    ["visible", "locked", "remote", "published", "archived", "mask", "clipsContent"].every(
      (key) => node[key] === undefined || typeof node[key] === "boolean",
    ) &&
    ["componentId", "familyId", "labelFor", "key", "layoutMode"].every(
      (key) => node[key] === undefined || validId(node[key]),
    ) &&
    ["styles", "bindings", "properties"].every(
      (key) => node[key] === undefined || object(node[key]),
    ) &&
    (node.effects === undefined || Array.isArray(node.effects)) &&
    (node.text === undefined || (typeof node.text === "string" && node.text.length <= 100_000))
  );
}

export function parseSnapshot(input: unknown): SnapshotV1 {
  if (
    !object(input) ||
    input.schemaVersion !== 1 ||
    typeof input.fileKey !== "string" ||
    !fileKeyPattern.test(input.fileKey) ||
    (input.source !== "rest" && input.source !== "plugin" && input.source !== "fixture") ||
    typeof input.revision !== "string" ||
    !input.revision ||
    input.revision.length > 256 ||
    (input.scope !== "file" && input.scope !== "page" && input.scope !== "selection") ||
    (input.historical !== undefined && typeof input.historical !== "boolean") ||
    !Array.isArray(input.roots) ||
    !input.roots.length ||
    !input.roots.every(validId) ||
    new Set(input.roots).size !== input.roots.length ||
    !Array.isArray(input.nodes) ||
    input.nodes.length > maxSnapshotNodes ||
    !input.nodes.every(validNode) ||
    !object(input.coverage)
  )
    throw new Error("Invalid Figma snapshot v1.");

  const snapshot = input as SnapshotV1;
  if (!coverageKeys.every((key) => coverageEntry(snapshot.coverage[key]))) {
    throw new Error("Invalid Figma snapshot coverage.");
  }
  if (
    (input.resources !== undefined &&
      (!object(input.resources) || !Object.values(input.resources).every(object))) ||
    (snapshot.coverage.text.status === "unavailable" &&
      snapshot.nodes.some((node) => node.text !== undefined))
  )
    throw new Error("Inconsistent Figma snapshot resources or text coverage.");

  const ids = new Map(snapshot.nodes.map((node) => [node.id, node]));
  if (ids.size !== snapshot.nodes.length || snapshot.roots.some((id) => !ids.has(id))) {
    throw new Error("Figma snapshot has duplicate or missing node IDs.");
  }
  const done = new Set<string>();
  for (const node of snapshot.nodes) {
    const path = new Set<string>();
    let cursor: SnapshotNode | undefined = node;
    while (cursor && !done.has(cursor.id)) {
      if (path.has(cursor.id)) throw new Error("Figma snapshot contains a parent cycle.");
      path.add(cursor.id);
      cursor = cursor.parentId === null ? undefined : ids.get(cursor.parentId);
    }
    for (const id of path) done.add(id);
  }
  return snapshot;
}

export function indexNodes(snapshot: SnapshotV1) {
  const byId = new Map<string, SnapshotNode>();
  const children = new Map<string, SnapshotNode[]>();
  for (const node of snapshot.nodes) {
    byId.set(node.id, node);
    if (node.parentId === null) continue;
    const siblings = children.get(node.parentId);
    if (siblings) siblings.push(node);
    else children.set(node.parentId, [node]);
  }
  return { byId, children };
}

export function nodeUrl(fileKey: string, id: string) {
  return `https://www.figma.com/design/${fileKey}?node-id=${encodeURIComponent(id)}`;
}
