import { describe, expect, it } from "vitest";

import { layer, layoutFixture } from "./layout.fixtures.ts";
import { planNames } from "./organize.ts";

describe("shared Figma rename preview", () => {
  it("blocks the whole preview on a sibling collision", () => {
    const a = layer("a", "page", "FRAME", 0, 0, 50, 50, "Old/Card");
    const b = layer("b", "page", "FRAME", 500, 600, 50, 50, "New/Card");
    const result = planNames(layoutFixture([a.id], [a, b]), { find: "Old/", replace: "New/" });
    expect(result.conflicts[0]).toContain("Name conflict");
    expect(result.operations).toEqual([]);
  });

  it("replaces text literally and leaves geometry untouched", () => {
    const a = layer("a", "page", "FRAME", 500, 600, 50, 50, "Card.*");
    const result = planNames(layoutFixture([a.id], [a]), { find: ".*", replace: "" });
    expect(result.conflicts).toEqual([]);
    expect(result.operations).toEqual([
      { after: "Card", before: "Card.*", id: a.id, kind: "rename" },
    ]);
  });

  it("only accepts explicit unpublished evidence for local masters and their descendants", () => {
    const master = layer("master", "page", "COMPONENT", 0, 0, 50, 50, "Old/Card");
    const detail = layer("detail", master.id, "TEXT", 10, 10, 20, 20, "Old/Label");
    for (const published of [true, false, undefined]) {
      const snapshot = layoutFixture([master.id, detail.id], [{ ...master, published }, detail]);
      const plan = planNames(snapshot, { find: "Old/", replace: "New/", target: "siblings" });
      if (published === false) {
        expect(plan.operations.map(({ id }) => id)).toEqual([master.id, detail.id]);
      } else {
        expect(plan.operations).toEqual([]);
        const reason = published ? /is published/ : /status.+could not be verified/;
        expect(plan.skipped).toEqual([
          { id: master.id, reason: expect.stringMatching(reason) },
          { id: detail.id, reason: expect.stringMatching(reason) },
        ]);
      }
    }
  });

  it("protects layers whose page has a verified archive marker", () => {
    const sample = layer("sample", "page", "FRAME", 0, 0, 50, 50, "Old/Card");
    const snapshot = layoutFixture([sample.id], [sample]);
    const plan = planNames(
      {
        ...snapshot,
        nodes: snapshot.nodes.map((node) =>
          node.id === "page" ? { ...node, archived: true } : node,
        ),
      },
      { find: "Old/", replace: "New/" },
    );
    expect(plan.operations).toEqual([]);
    expect(plan.skipped).toEqual([{ id: sample.id, reason: expect.stringMatching(/archived/) }]);
  });
});
