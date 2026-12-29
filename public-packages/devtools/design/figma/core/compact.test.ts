import { describe, expect, it } from "vitest";

import { planCompact } from "./compact.ts";
import { layer, layoutFixture, simulateLayout } from "./layout.fixtures.ts";

describe("shared Figma compact", () => {
  it("fits two oversized categories before repacking their parent and is idempotent", () => {
    const parent = layer("parent", "page", "SECTION", 80, 90, 4600, 3300);
    const a = layer("a", "parent", "SECTION", 150, 200, 800, 700);
    const b = layer("b", "parent", "FRAME", 1200, 1700, 900, 800);
    const snapshot = layoutFixture(
      [parent.id],
      [
        parent,
        a,
        b,
        layer("title", "a", "TEXT", 48, 48, 160, 20, "Section title"),
        layer("a1", "a", "INSTANCE", 360, 320, 180, 90),
        layer("b1", "b", "FRAME", 570, 160, 100, 130),
      ],
    );
    const options = { columns: 5, depth: 2, order: "longest-first" } as const;
    const plan = planCompact(snapshot, options);
    expect(plan.conflicts).toEqual([]);
    expect(plan.operations.filter(({ kind }) => kind === "resize").map(({ id }) => id)).toEqual([
      "a",
      "b",
      "parent",
    ]);
    const after = simulateLayout(snapshot, plan);
    expect(planCompact(after, options).operations).toEqual([]);
  });

  it("fits around heading and locked obstruction with minimum padding", () => {
    const parent = layer("parent", "page", "FRAME", 10, 10, 1000, 1000);
    const heading = layer("title", "parent", "TEXT", 40, 30, 220, 30, "Category heading");
    const locked = { ...layer("locked", "parent", "RECTANGLE", 40, 95, 160, 120), locked: true };
    const snapshot = layoutFixture(
      [parent.id],
      [parent, heading, locked, layer("item", "parent", "FRAME", 300, 360, 120, 150)],
    );
    const plan = planCompact(snapshot, { gapX: 20, gapY: 20 });
    expect(plan.conflicts).toEqual([]);
    expect(plan.operations.some(({ id }) => id === locked.id || id === heading.id)).toBe(false);
    const after = simulateLayout(snapshot, plan);
    const rect = after.nodes.find(({ id }) => id === parent.id)?.bounds;
    expect(rect?.width).toBeGreaterThanOrEqual(300);
    expect(rect?.height).toBeGreaterThanOrEqual(247);
    expect(planCompact(after, { gapX: 20, gapY: 20 }).operations).toEqual([]);
  });
});

it("fits a spanning header rule and right-aligned link without moving the title", () => {
  const parent = layer("parent", "page", "FRAME", 10, 10, 1000, 1000);
  const title = layer("title", "parent", "TEXT", 32, 30, 200, 30, "Section title");
  const rule = layer("rule", "parent", "RECTANGLE", 32, 80, 936, 2, "Section rule");
  const back = layer("back", "parent", "TEXT", 898, 30, 70, 30, "Back to cover");
  const item = layer("item", "parent", "FRAME", 300, 360, 120, 150);
  const snapshot = layoutFixture([parent.id], [parent, title, rule, back, item]);
  const plan = planCompact(snapshot);
  expect(plan.conflicts).toEqual([]);
  expect(plan.operations.some(({ id }) => id === title.id)).toBe(false);
  expect(plan.operations.some(({ id, kind }) => id === rule.id && kind === "resize")).toBe(true);
  expect(plan.operations.some(({ id, kind }) => id === back.id && kind === "move")).toBe(true);
  const after = simulateLayout(snapshot, plan);
  expect(after.nodes.find(({ id }) => id === parent.id)?.bounds?.width).toBeLessThan(400);
  expect(planCompact(after).operations).toEqual([]);
});
