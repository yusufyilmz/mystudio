import { describe, expect, it } from "vitest";

import { classifyComponents, planArchive } from "./clean.ts";
import { parsePlan } from "./plan.ts";
import { snapshotFixture } from "./snapshot.fixtures.ts";
import type { SnapshotV1 } from "./snapshot.ts";

const bounds = { height: 32, width: 120, x: 12, y: 30 };

function library(): SnapshotV1 {
  const snapshot = snapshotFixture();
  return {
    ...snapshot,
    nodes: [
      ...snapshot.nodes,
      { archived: true, bounds, id: "2:1", name: "Retired", parentId: "1:1", type: "SECTION" },
      {
        bounds,
        id: "2:2",
        name: "Legacy",
        parentId: "2:1",
        published: false,
        remote: false,
        type: "COMPONENT",
      },
      {
        bounds,
        id: "2:3",
        name: "Fresh",
        parentId: "1:1",
        published: false,
        remote: false,
        type: "COMPONENT",
      },
      { bounds, id: "2:4", name: "Pending", parentId: "1:1", remote: false, type: "COMPONENT" },
      {
        bounds,
        id: "2:5",
        name: "Archive copy",
        parentId: "1:1",
        published: false,
        remote: false,
        type: "COMPONENT",
      },
    ],
  };
}

const evidence = {
  complete: true,
  fileKey: "FictionalLibrary",
  mappings: [{ kind: "code-connect", nodeId: "2:2", symbol: "LegacyCompact" }],
  schemaVersion: 1,
};
function rows(snapshot: SnapshotV1, review: unknown = evidence) {
  return new Map(classifyComponents(snapshot, review).rows.map((entry) => [entry.id, entry]));
}

describe("Figma Components cleanup", () => {
  it("keeps an archived mapped family protected and keeps archive names as hints", () => {
    const result = rows(library());
    expect(result.get("2:2")).toMatchObject({
      action: "already-archived",
      codeMappings: [expect.objectContaining({ symbol: "LegacyCompact" })],
      lifecycle: "archived",
      usage: "no-references-in-file",
    });
    expect(result.get("2:5")).toMatchObject({ action: "blocked", lifecycle: "uncertain" });
    expect(result.get("2:4")?.blockers).toContain("publication-unknown");
    expect(rows(library(), null).get("2:3")?.blockers).toContain("code-evidence-unknown");
  });

  it("previews one intact move and blocks the whole batch when a nested hidden use appears", () => {
    const snapshot = library();
    const plan = planArchive(snapshot, ["2:3"], "2:1", evidence);
    expect(parsePlan(plan).operations).toEqual([
      {
        after: { parentId: "2:1" },
        before: { bounds, index: 5, parentId: "1:1" },
        id: "2:3",
        kind: "archive",
      },
    ]);
    const changed: SnapshotV1 = {
      ...snapshot,
      nodes: [
        ...snapshot.nodes,
        {
          componentId: "2:3",
          id: "3:1",
          name: "Hidden",
          parentId: "1:3",
          type: "INSTANCE",
          visible: false,
        },
      ],
    };
    expect(rows(changed).get("2:3")).toMatchObject({
      action: "blocked",
      activePlacements: 0,
      references: 1,
    });
    expect(planArchive(changed, ["2:3"], "2:1", evidence).operations).toHaveLength(0);
  });

  it("keeps partial usage unknown and rejects an unverified destination", () => {
    const snapshot = library();
    expect(rows({ ...snapshot, scope: "page" }).get("2:3")).toMatchObject({
      action: "blocked",
      usage: "unknown",
    });
    expect(planArchive(snapshot, ["2:3"], "1:2", evidence).conflicts).not.toHaveLength(0);
  });
});
