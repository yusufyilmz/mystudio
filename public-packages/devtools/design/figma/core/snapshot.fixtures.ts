import type { SnapshotV1 } from "./snapshot.ts";

export function snapshotFixture(): SnapshotV1 {
  const complete = { status: "complete" } as const;
  const bounds = { height: 40, width: 120, x: 32, y: 32 };
  return {
    coverage: {
      nodes: complete,
      styles: complete,
      text: complete,
      usage: complete,
      variables: complete,
    },
    fileKey: "FictionalLibrary",
    nodes: [
      { id: "1:1", name: "Examples", parentId: null, type: "CANVAS" },
      { bounds, id: "1:2", name: "Demo", parentId: "1:1", type: "FRAME" },
      {
        bindings: { opacity: { id: "VariableID:1:1" } },
        bounds,
        componentId: "1:6",
        id: "1:3",
        name: "Example",
        parentId: "1:2",
        type: "INSTANCE",
      },
      { bounds, id: "1:4", labelFor: "1:2", name: "Demo label", parentId: "1:1", type: "TEXT" },
      { bounds, id: "1:5", locked: true, name: "Guide", parentId: "1:1", type: "FRAME" },
      { bounds, id: "1:6", name: "Example", parentId: "1:1", type: "COMPONENT" },
    ],
    resources: {
      variables: {
        "VariableID:1:1": {
          valuesByMode: { "1:0": { id: "VariableID:1:2", type: "VARIABLE_ALIAS" } },
        },
      },
    },
    revision: "100",
    roots: ["1:1"],
    schemaVersion: 1,
    scope: "file",
    source: "fixture",
  };
}
