import { describe, expect, it } from "vitest";

import { layer, layoutFixture, simulateLayout } from "./layout.fixtures.ts";
import { planLayout } from "./layout.ts";

describe("shared Figma layout", () => {
  it.each([17, 7, 9])(
    "lays out %i elements without overlap and keeps the heading fixed",
    (count) => {
      const frame = layer("frame", "page", "SECTION", 0, 0, 5500, 5000);
      const heading = layer("heading", "frame", "TEXT", 32, 32, 180, 34, "Category heading");
      const items = Array.from({ length: count }, (_, index) =>
        layer(
          `sample:${index}`,
          "frame",
          "INSTANCE",
          32,
          110 + index * 190,
          100 + index * 5,
          110 + index,
        ),
      );
      const snapshot = layoutFixture([frame.id], [frame, heading, ...items]);
      const options = { columns: 5, mode: "grid" } as const;
      const plan = planLayout(snapshot, { ...options, rows: 4 });
      expect(plan.conflicts).toEqual([]);
      const after = simulateLayout(snapshot, plan);
      const bounds = items.map(({ id }) => after.nodes.find((node) => node.id === id)?.bounds);
      expect(new Set(bounds.slice(0, 5).map((rect) => rect?.y)).size).toBe(1);
      expect(after.nodes.find((node) => node.id === heading.id)?.bounds).toEqual(heading.bounds);
      expect(planLayout(after, { ...options, rows: 4 }).operations).toEqual([]);
      if (count === 17) {
        const rejected = planLayout(snapshot, { ...options, rows: 3 });
        expect(rejected.conflicts[0]).toContain("15 cells");
        expect(rejected.operations).toEqual([]);
      }
    },
  );

  it("keeps a family label attached in longest-first masonry", () => {
    const frame = layer("frame", "page", "SECTION", 0, 0, 5000, 5000);
    const items = [
      layer("label", "frame", "TEXT", 204, 397, 140, 20, "Family · First"),
      layer("first", "frame", "FRAME", 200, 425, 120, 330, "First"),
      layer("next", "frame", "FRAME", 500, 140, 190, 100, "Second"),
    ];
    const snapshot = layoutFixture([frame.id], [frame, ...items]);
    const plan = planLayout(snapshot, { columns: 2, order: "longest-first" });
    expect(plan.conflicts).toEqual([]);
    const after = simulateLayout(snapshot, plan);
    const label = after.nodes.find(({ id }) => id === "label")?.bounds;
    const first = after.nodes.find(({ id }) => id === "first")?.bounds;
    expect((first?.y ?? 0) - (label?.y ?? 0)).toBe(28);
    expect((label?.x ?? 0) - (first?.x ?? 0)).toBe(4);
  });

  it("blocks incomplete sibling bounds and masks before producing operations", () => {
    const frame = layer("frame", "page", "FRAME", 0, 0, 900, 600);
    const item = layer("item", "frame", "FRAME", 170, 170, 100, 100);
    const missing = layoutFixture(
      [frame.id],
      [{ ...frame, properties: { childrenComplete: false } }, item],
    );
    expect(planLayout(missing, {}).conflicts[0]).toContain("coverage");
    const mask = { ...layer("mask", "frame", "RECTANGLE", 30, 30, 100, 100), mask: true };
    expect(planLayout(layoutFixture([frame.id], [frame, item, mask]), {}).operations).toEqual([]);
  });
});

describe("bounded layout scope", () => {
  it("only constrains relevant roots, siblings and ancestors in a large capture", () => {
    const chosen = layer("chosen", "page", "FRAME", 0, 0, 1200, 1000);
    const sibling = layer("unrelated", "page", "SECTION", 2000, 0, 900, 2000);
    const sample = layer("chosen-item", chosen.id, "INSTANCE", 710, 700, 160, 90);
    const descendants = Array.from({ length: 10_000 }, (_, i) =>
      layer(`unrelated:${i}`, sibling.id, "FRAME", 0, 0, 10, 10),
    );
    const plan = planLayout(
      layoutFixture([chosen.id], [chosen, sample, sibling, ...descendants]),
      {},
    );
    expect(plan.conflicts).toEqual([]);
    expect(plan.constraints.map(({ id }) => id)).toEqual([
      "chosen",
      "chosen-item",
      "page",
      "unrelated",
    ]);
  });

  it("keeps a linked sibling label attached during safe relocation", () => {
    const chosen = layer("chosen", "page", "SECTION", 100, 100, 160, 480);
    const heading = {
      ...layer("label", "page", "TEXT", 100, 60, 85, 20, "Family · Example"),
      labelFor: chosen.id,
    };
    const nearby = layer("fixed", "page", "SECTION", 270, 100, 350, 200);
    const examples = [
      layer("first", chosen.id, "INSTANCE", 32, 32, 100, 160),
      layer("second", chosen.id, "INSTANCE", 32, 220, 100, 160),
    ];
    const snapshot = layoutFixture([chosen.id], [chosen, heading, nearby, ...examples]);
    const options = { columns: 2, relocate: true } as const;
    const plan = planLayout(snapshot, options);
    expect(plan.conflicts).toEqual([]);
    expect(plan.operations.filter(({ kind }) => kind === "move").map(({ id }) => id)).toContain(
      heading.id,
    );
    const after = simulateLayout(snapshot, plan);
    const chosenBox = after.nodes.find(({ id }) => id === chosen.id)!.bounds!;
    const labelBox = after.nodes.find(({ id }) => id === heading.id)!.bounds!;
    expect(chosenBox.y - labelBox.y).toBe(40);
    expect(chosenBox.x - labelBox.x).toBe(0);
    const locked = layoutFixture(
      [chosen.id],
      [chosen, { ...heading, locked: true }, nearby, ...examples],
    );
    expect(planLayout(locked, options).operations).toEqual([]);
  });
});
