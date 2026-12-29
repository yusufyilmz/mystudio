import { describe, expect, it } from "vitest";

import { audit } from "./audit.ts";
import { snapshotFixture } from "./snapshot.fixtures.ts";
import type { SnapshotNode, SnapshotV1 } from "./snapshot.ts";

function library(): SnapshotV1 {
  const snapshot = snapshotFixture();
  const master: SnapshotNode = {
    id: "2:1",
    name: "Notifications",
    parentId: "1:1",
    type: "COMPONENT_SET",
  };
  return {
    ...snapshot,
    nodes: [
      ...snapshot.nodes,
      master,
      { id: "2:2", name: "Density=Wide", parentId: master.id, type: "COMPONENT" },
      { id: "2:3", name: "Notifications (Copy 2)", parentId: "1:1", type: "COMPONENT" },
      ...Array.from(
        { length: 10 },
        (_, index): SnapshotNode => ({
          componentId: "2:2",
          id: `3:${index}`,
          name: "Nested",
          parentId: "1:3",
          type: "INSTANCE",
          visible: index !== 0,
        }),
      ),
    ],
  };
}

describe("Figma audit", () => {
  it("counts hidden and nested references independently of the example cap", () => {
    const snapshot = library();
    const result = audit(snapshot);
    expect(result.families.find((row) => row.id === "2:1")).toMatchObject({
      activePlacements: 0,
      references: 10,
      usage: "in-use",
      variantIds: ["2:2"],
    });
    expect(result.families.find((row) => row.id === "2:1")?.instanceIds).toHaveLength(8);
    expect(result.families.some((row) => row.id === "2:2")).toBe(false);
    expect(result.findings.some(({ rule }) => rule === "normalized-name")).toBe(true);
    expect(audit({ ...snapshot, nodes: [...snapshot.nodes].reverse() }).findings).toEqual(
      result.findings,
    );
  });

  it("never proves non-use from partial, narrowed or unresolved input", () => {
    const snapshot = library();
    expect(audit(snapshot, { unused: true }).findings).toEqual([
      expect.objectContaining({ id: "unused/FictionalLibrary/2:3" }),
    ]);
    const partial = { reason: "Permission denied", status: "partial" } as const;
    for (const input of [
      { ...snapshot, scope: "page" as const },
      { ...snapshot, coverage: { ...snapshot.coverage, usage: partial } },
      {
        ...snapshot,
        nodes: [
          ...snapshot.nodes,
          { id: "4:1", name: "Unknown", parentId: "1:1", type: "INSTANCE" },
        ],
      },
    ]) {
      const result = audit(input, { unused: true });
      expect(result.families.find(({ id }) => id === "2:3")?.usage).toBe("unknown");
      expect(result.findings).toHaveLength(0);
    }
  });
});
