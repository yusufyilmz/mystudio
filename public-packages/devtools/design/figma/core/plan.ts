import type { Bounds, SnapshotV1 } from "./snapshot.ts";
import {
  fileKeyPattern,
  maxSnapshotNodes,
  normalizeConstraints,
  object,
  validBounds,
  validId,
  validName,
} from "./snapshot.ts";

export type Operation =
  | { kind: "move" | "resize"; id: string; before: Bounds; after: Bounds }
  | { kind: "rename"; id: string; before: string; after: string }
  | {
      kind: "archive";
      id: string;
      before: { parentId: string; index: number; bounds: Bounds };
      after: { parentId: string };
    };

export type PlanOptions = Record<string, string | number | boolean | readonly string[]>;
export type PlanV1 = {
  schemaVersion: 1;
  kind: "layout" | "compact" | "organize" | "archive";
  fileKey: string;
  roots: readonly string[];
  revision: string;
  historical?: boolean;
  options: PlanOptions;
  operations: readonly Operation[];
  constraints: readonly { id: string; state: string }[];
  skipped: readonly { id: string; reason: string }[];
  conflicts: readonly string[];
  summary?: Record<string, unknown>;
};

function validOperation(value: unknown): value is Operation {
  if (!object(value) || !validId(value.id)) return false;
  const { before, after } = value;
  switch (value.kind) {
    case "move":
      return (
        validBounds(before) &&
        validBounds(after) &&
        before.width === after.width &&
        before.height === after.height
      );
    case "resize":
      return (
        validBounds(before) && validBounds(after) && before.x === after.x && before.y === after.y
      );
    case "rename":
      return validName(before) && validName(after) && after.trim().length > 0;
    case "archive":
      return (
        object(before) &&
        object(after) &&
        validId(before.parentId) &&
        validId(after.parentId) &&
        after.parentId !== before.parentId &&
        after.parentId !== value.id &&
        typeof before.index === "number" &&
        Number.isSafeInteger(before.index) &&
        before.index >= 0 &&
        validBounds(before.bounds)
      );
    default:
      return false;
  }
}

function validOption(value: unknown) {
  return (
    validName(value) ||
    typeof value === "boolean" ||
    (typeof value === "number" && Number.isFinite(value)) ||
    (Array.isArray(value) && value.length <= maxSnapshotNodes && value.every(validName))
  );
}

export function parsePlan(input: unknown): PlanV1 {
  if (
    !object(input) ||
    input.schemaVersion !== 1 ||
    (input.kind !== "layout" &&
      input.kind !== "compact" &&
      input.kind !== "organize" &&
      input.kind !== "archive") ||
    typeof input.fileKey !== "string" ||
    !fileKeyPattern.test(input.fileKey) ||
    typeof input.revision !== "string" ||
    !input.revision ||
    input.revision.length > 256 ||
    (input.historical !== undefined && typeof input.historical !== "boolean") ||
    !Array.isArray(input.roots) ||
    !input.roots.length ||
    !input.roots.every(validId) ||
    new Set(input.roots).size !== input.roots.length ||
    !object(input.options) ||
    Object.keys(input.options).length > 32 ||
    !Object.values(input.options).every(validOption) ||
    !Array.isArray(input.operations) ||
    input.operations.length > maxSnapshotNodes * 2 ||
    !input.operations.every(validOperation) ||
    !Array.isArray(input.constraints) ||
    input.constraints.length > maxSnapshotNodes ||
    !input.constraints.every(
      (entry) =>
        object(entry) &&
        validId(entry.id) &&
        typeof entry.state === "string" &&
        entry.state.length <= 16_384,
    ) ||
    !Array.isArray(input.skipped) ||
    input.skipped.length > maxSnapshotNodes ||
    !input.skipped.every(
      (entry) => object(entry) && validId(entry.id) && validName(entry.reason),
    ) ||
    !Array.isArray(input.conflicts) ||
    input.conflicts.length > maxSnapshotNodes ||
    !input.conflicts.every(validName) ||
    (input.summary !== undefined && !object(input.summary))
  )
    throw new Error("Invalid Figma plan v1.");

  const plan = input as PlanV1;
  const operationKeys = new Set(plan.operations.map(({ id, kind }) => `${kind}/${id}`));
  const constraints = new Set(plan.constraints.map(({ id }) => id));
  if (
    operationKeys.size !== plan.operations.length ||
    constraints.size !== plan.constraints.length ||
    plan.operations.some(
      ({ id, kind }) =>
        !constraints.has(id) ||
        (kind === "archive") !== (plan.kind === "archive") ||
        (kind === "rename" && plan.kind !== "organize"),
    )
  )
    throw new Error("Inconsistent Figma plan operations.");
  return plan;
}

export function createPlan(
  snapshot: SnapshotV1,
  kind: PlanV1["kind"],
  options: PlanOptions,
  roots: readonly string[] = snapshot.roots,
): PlanV1 {
  return {
    conflicts: [],
    constraints: [],
    fileKey: snapshot.fileKey,
    historical: snapshot.historical,
    kind,
    operations: [],
    options,
    revision: snapshot.revision,
    roots,
    schemaVersion: 1,
    skipped: [],
  };
}

export function nodeConstraint(node: SnapshotV1["nodes"][number]) {
  return makeNodeConstraint(node, node.published);
}

export function layoutNodeConstraint(node: SnapshotV1["nodes"][number]) {
  return makeNodeConstraint(node);
}

function makeNodeConstraint(node: SnapshotV1["nodes"][number], published?: boolean) {
  const {
    id,
    parentId,
    type,
    name,
    bounds,
    transform,
    layoutMode,
    visible,
    locked,
    mask,
    clipsContent,
    labelFor,
    componentId,
    familyId,
    remote,
    archived,
    properties,
  } = node;
  const axes = transform && [transform[0][0], transform[0][1], transform[1][0], transform[1][1]];
  const orientation = axes?.every((value, index) => value === (index === 0 || index === 3 ? 1 : 0))
    ? undefined
    : axes;
  const constraints = normalizeConstraints(properties?.constraints);
  const state = JSON.stringify([
    parentId,
    type === "PAGE" ? "CANVAS" : type,
    name,
    bounds && [bounds.x, bounds.y, bounds.width, bounds.height],
    orientation,
    layoutMode ?? "NONE",
    visible !== false,
    locked === true,
    mask === true,
    clipsContent === true,
    labelFor,
    componentId,
    familyId,
    published,
    remote === true,
    archived === true,
    properties?.layoutPositioning === "ABSOLUTE",
    properties?.sectionContentsHidden === true,
    constraints?.horizontal,
    constraints?.vertical,
  ]);
  return { id, state };
}
