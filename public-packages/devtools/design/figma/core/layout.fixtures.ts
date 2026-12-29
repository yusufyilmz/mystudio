import type { SnapshotNode, SnapshotV1 } from "./snapshot.ts";

export function layer(
  id: string,
  parentId: string,
  type: string,
  x: number,
  y: number,
  width: number,
  height: number,
  name = id,
): SnapshotNode {
  return { bounds: { height, width, x, y }, id, name, parentId, type };
}

export function layoutFixture(roots: string[], layers: SnapshotNode[]): SnapshotV1 {
  const complete = { status: "complete" as const };
  return {
    coverage: {
      nodes: complete,
      styles: complete,
      text: complete,
      usage: complete,
      variables: complete,
    },
    fileKey: "LayoutFixture",
    nodes: [{ id: "page", name: "Library", parentId: null, type: "CANVAS" }, ...layers],
    revision: "layout",
    roots,
    schemaVersion: 1,
    scope: "selection",
    source: "fixture",
  };
}

export function simulateLayout(snapshot: SnapshotV1, plan: import("./plan.ts").PlanV1): SnapshotV1 {
  const nodes = snapshot.nodes.map((node) => ({ ...node }));
  for (const step of plan.operations) {
    const node = nodes.find(({ id }) => id === step.id);
    if (node && (step.kind === "move" || step.kind === "resize")) node.bounds = step.after;
  }
  return { ...snapshot, nodes };
}
