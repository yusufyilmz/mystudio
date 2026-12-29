import type { Operation, PlanV1 } from "../core/plan.ts";
import type { Bounds } from "../core/snapshot.ts";
import {
  archiveMetadataKey,
  archiveMetadataValue,
  hasArchiveMetadata,
} from "./archive-metadata.ts";

export type EditableNode = {
  id: string;
  type: string;
  name: string;
  parent: EditableNode | null;
  children?: readonly EditableNode[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  locked?: boolean;
  removed?: boolean;
  getPluginData?(key: string): string;
  setPluginData?(key: string, value: string): void;
  resizeWithoutConstraints?(width: number, height: number): void;
  insertChild?(index: number, node: EditableNode): void;
};

type Step = { id: string; check(): void; apply(): void; restore(): void; restored(): boolean };

export function editorBounds(node: EditableNode): Bounds | undefined {
  const { x, y, width, height } = node;
  if (x === undefined || y === undefined || width === undefined || height === undefined) return;
  return { height, width, x, y };
}

function position(node: EditableNode, { x, y }: Bounds) {
  node.x = x;
  node.y = y;
}

function sameBounds(actual: Bounds | undefined, expected: Bounds) {
  return (
    actual &&
    (["x", "y", "width", "height"] as const).every(
      (field) => Math.abs(actual[field] - expected[field]) < 0.001,
    )
  );
}

function archiveMetadataStep(node: EditableNode): Step | undefined {
  if (hasArchiveMetadata(node)) return;
  const read = () => node.getPluginData?.(archiveMetadataKey);
  const before = read();
  if (!node.setPluginData || before === undefined || (before && !before.startsWith("v1:"))) {
    throw new Error(
      `Figma cannot save archive metadata on ${node.id}. Choose another destination.`,
    );
  }
  const write = (value: string) => {
    node.setPluginData?.(archiveMetadataKey, value);
    if (read() !== value) throw new Error(`Figma did not save archive metadata on ${node.id}.`);
  };
  return {
    apply() {
      try {
        write(archiveMetadataValue(node.id));
      } catch (cause) {
        throw new Error(`Figma could not save archive metadata on ${node.id}.`, { cause });
      }
    },
    check() {
      if (read() !== before) throw new Error(`Archive metadata changed on ${node.id}.`);
    },
    id: node.id,
    restore() {
      if (read() !== before) write(before);
    },
    restored: () => read() === before,
  };
}

function stepFor(
  operation: Operation,
  node: EditableNode,
  targets: ReadonlyMap<string, EditableNode>,
): Step {
  const { id } = operation;
  if (operation.kind === "rename") {
    const { before, after } = operation;
    return {
      apply() {
        node.name = after;
        if (node.name !== after) throw new Error(`Figma did not rename ${id}.`);
      },
      check() {
        if (node.name !== before) throw new Error(`The name of ${id} changed.`);
      },
      id,
      restore() {
        node.name = before;
      },
      restored: () => node.name === before,
    };
  }
  if (operation.kind === "archive") {
    const { before, after } = operation;
    const source = targets.get(before.parentId);
    const destination = targets.get(after.parentId);
    if (
      !source?.insertChild ||
      !destination?.insertChild ||
      !source.children ||
      !destination.children
    ) {
      throw new Error(`The archive source or destination for ${id} is unavailable.`);
    }
    const originalIndex = before.index;
    const archiveIndex = destination.children.length;
    return {
      apply() {
        destination.insertChild?.(archiveIndex, node);
        if (node.parent !== destination) throw new Error(`Figma did not archive ${id}.`);
      },
      check() {
        if (
          node.parent !== source ||
          source.children?.indexOf(node) !== originalIndex ||
          !sameBounds(editorBounds(node), before.bounds)
        ) {
          throw new Error(`The archive source for ${id} changed.`);
        }
      },
      id,
      restore() {
        if (node.parent !== source)
          source.insertChild?.(Math.min(originalIndex, source.children?.length ?? 0), node);
        if (!sameBounds(editorBounds(node), before.bounds)) position(node, before.bounds);
      },
      restored: () =>
        node.parent === source &&
        source.children?.indexOf(node) === originalIndex &&
        Boolean(sameBounds(editorBounds(node), before.bounds)),
    };
  }
  if (operation.kind === "move") {
    const { before, after } = operation;
    return {
      apply() {
        position(node, after);
        if (!sameBounds(editorBounds(node), after))
          throw new Error(`Figma did not move ${id} to the previewed position.`);
      },
      check() {
        if (!sameBounds(editorBounds(node), before))
          throw new Error(`The position of ${id} changed.`);
      },
      id,
      restore() {
        position(node, before);
      },
      restored: () => Boolean(sameBounds(editorBounds(node), before)),
    };
  }
  if (!node.resizeWithoutConstraints)
    throw new Error(`Figma cannot resize ${id} without changing its children.`);
  const resize = (bounds: Bounds) => node.resizeWithoutConstraints?.(bounds.width, bounds.height);
  return {
    apply() {
      resize(operation.after);
      if (!sameBounds(editorBounds(node), operation.after))
        throw new Error(`Figma did not resize ${id} to the previewed size.`);
    },
    check() {
      if (!sameBounds(editorBounds(node), operation.before))
        throw new Error(`The size of ${id} changed.`);
    },
    id,
    restore() {
      resize(operation.before);
    },
    restored: () =>
      node.width === operation.before.width && node.height === operation.before.height,
  };
}

export class FigmaRestoreError extends Error {
  readonly affectedIds: readonly string[];

  constructor(affectedIds: readonly string[], cause: unknown) {
    super(`Figma could not restore layers: ${affectedIds.join(", ")}.`, { cause });
    this.affectedIds = affectedIds;
  }
}

/** Receives only a fresh plan rebuilt by the editor and already confirmed by the user. */
export function executeOperations(
  plan: PlanV1,
  targets: ReadonlyMap<string, EditableNode>,
  commitUndo: () => void,
) {
  // Remove later siblings first so the inverse sequence restores their original indices.
  const operations =
    plan.kind === "archive"
      ? [...plan.operations].sort((a, b) =>
          a.kind === "archive" && b.kind === "archive" ? b.before.index - a.before.index : 0,
        )
      : plan.operations;
  const steps = operations.map((operation) => {
    const node = targets.get(operation.id);
    if (!node || node.removed || node.locked)
      throw new Error(`Layer ${operation.id} cannot be edited.`);
    return stepFor(operation, node, targets);
  });
  const archive = operations.find((operation) => operation.kind === "archive");
  if (archive) {
    const destination = targets.get(archive.after.parentId);
    if (!destination) throw new Error("The archive destination is unavailable.");
    const step = archiveMetadataStep(destination);
    if (step) steps.unshift(step);
  }
  const touched: Step[] = [];
  try {
    for (const step of steps) {
      step.check();
      touched.push(step);
      step.apply();
    }
    if (touched.length) commitUndo();
  } catch (error) {
    const unrestored = new Set<string>();
    for (const step of touched.reverse()) {
      try {
        step.restore();
      } catch {
        unrestored.add(step.id);
      }
    }
    for (const step of touched) {
      try {
        if (!step.restored()) unrestored.add(step.id);
      } catch {
        unrestored.add(step.id);
      }
    }
    if (unrestored.size) throw new FigmaRestoreError([...unrestored], error);
    throw error;
  }
  return operations.length;
}
