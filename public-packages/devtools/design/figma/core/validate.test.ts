import { describe, expect, it } from "vitest";

import { planCompact } from "./compact.ts";
import { snapshotFixture } from "./snapshot.fixtures.ts";
import type { SnapshotV1 } from "./snapshot.ts";
import { validatePlan } from "./validate.ts";

function editableCapture(): SnapshotV1 {
  const snapshot = snapshotFixture();
  return {
    ...snapshot,
    nodes: snapshot.nodes.map((node) =>
      node.id === "1:2"
        ? { ...node, bounds: { height: 900, width: 900, x: 32, y: 80 } }
        : node.id === "1:3"
          ? { ...node, bounds: { height: 40, width: 120, x: 320, y: 320 } }
          : node.id === "1:4"
            ? {
                ...node,
                bounds: { height: 24, width: 120, x: 32, y: 24 },
                labelFor: undefined,
                name: "Section title",
                parentId: "1:2",
              }
            : node.id === "1:5"
              ? { ...node, bounds: { height: 50, width: 80, x: 600, y: 32 }, parentId: "1:2" }
              : node.id === "1:6"
                ? { ...node, bounds: { height: 40, width: 120, x: 980, y: 32 } }
                : node,
    ),
    roots: ["1:2"],
    scope: "selection",
  };
}

describe("Figma plan validation", () => {
  it("rebuilds the same preview and detects a changed obstacle or heading", () => {
    const current = editableCapture();
    const plan = planCompact(current, {});
    expect(plan.conflicts).toEqual([]);
    expect(validatePlan(plan, current).valid).toBe(true);
    for (const id of ["1:4", "1:5"]) {
      const changed = {
        ...current,
        nodes: current.nodes.map((node) =>
          node.id === id ? { ...node, name: "Changed after preview" } : node,
        ),
      };
      expect(validatePlan(plan, changed).valid).toBe(false);
    }
  });

  it("rejects foreign, historical editor and mismatched offline revisions", () => {
    const current = editableCapture();
    const plan = planCompact(current, {});
    expect(validatePlan(plan, { ...current, fileKey: "OtherFile" }).valid).toBe(false);
    expect(validatePlan(plan, { ...current, revision: "101" }).valid).toBe(false);
    expect(
      validatePlan(
        { ...plan, historical: true },
        { ...current, source: "plugin" },
        { editor: true },
      ).valid,
    ).toBe(false);
  });
});
