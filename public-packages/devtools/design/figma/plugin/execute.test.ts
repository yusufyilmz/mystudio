import { describe, expect, it, vi } from "vitest";

import { createPlan, type PlanV1 } from "../core/plan.ts";
import { snapshotFixture } from "../core/snapshot.fixtures.ts";
import { archiveMetadataKey, archiveMetadataValue } from "./archive-metadata.ts";
import { type EditableNode, executeOperations } from "./execute.ts";

const bounds = { height: 40, width: 120, x: 32, y: 32 };

function layer(id: string): EditableNode {
  return { id, name: id, parent: null, type: "FRAME", ...bounds };
}

function container(id: string) {
  const children: EditableNode[] = [];
  const data = new Map<string, string>();
  const node: EditableNode = {
    ...layer(id),
    children,
    getPluginData: (key) => data.get(key) ?? "",
    insertChild(index, child) {
      const current = child.parent?.children;
      if (current) (current as EditableNode[]).splice(current.indexOf(child), 1);
      children.splice(index, 0, child);
      child.parent = node;
    },
    setPluginData(key, value) {
      if (value) data.set(key, value);
      else data.delete(key);
    },
  };
  return node;
}

describe("Figma preview transaction", () => {
  it("rolls back touched geometry after a partial move and creates no undo boundary", () => {
    const first = layer("1:2");
    const second = layer("1:3");
    let y = second.y;
    Object.defineProperty(second, "y", {
      get: () => y,
      set(value) {
        if (value === 48) throw new Error("Injected editor failure.");
        y = value;
      },
    });
    const commit = vi.fn();
    const plan: PlanV1 = {
      ...createPlan(snapshotFixture(), "layout", {}),
      operations: [first, second].map(({ id }) => ({
        after: { ...bounds, x: 96, y: 48 },
        before: bounds,
        id,
        kind: "move",
      })),
    };
    expect(() =>
      executeOperations(
        plan,
        new Map([
          [first.id, first],
          [second.id, second],
        ]),
        commit,
      ),
    ).toThrow("Injected editor failure.");
    expect([first, second]).toEqual([
      expect.objectContaining(bounds),
      expect.objectContaining(bounds),
    ]);
    expect(commit).not.toHaveBeenCalled();
  });

  it("does not restore a stale layer that the transaction never touched", () => {
    const first = layer("1:2");
    const stale = { ...layer("1:3"), x: 900 };
    const plan: PlanV1 = {
      ...createPlan(snapshotFixture(), "layout", {}),
      operations: [first, stale].map(({ id }) => ({
        after: { ...bounds, x: 120 },
        before: bounds,
        id,
        kind: "move",
      })),
    };
    const commit = vi.fn();
    expect(() =>
      executeOperations(
        plan,
        new Map([
          [first.id, first],
          [stale.id, stale],
        ]),
        commit,
      ),
    ).toThrow("The position of 1:3 changed.");
    expect(first.x).toBe(bounds.x);
    expect(stale.x).toBe(900);
    expect(commit).not.toHaveBeenCalled();
  });

  it("archives intact siblings and restores their original order if the transaction fails", () => {
    const source = container("1:1");
    const destination = container("2:1");
    const a = layer("1:2");
    const b = layer("1:3");
    const remaining = layer("1:4");
    for (const [index, node] of [a, b, remaining].entries()) source.insertChild?.(index, node);
    const targets = new Map([source, destination, a, b].map((node) => [node.id, node]));
    const plan: PlanV1 = {
      ...createPlan(snapshotFixture(), "archive", {}),
      operations: [a, b].map(({ id }, index) => ({
        after: { parentId: destination.id },
        before: { bounds, index, parentId: source.id },
        id,
        kind: "archive",
      })),
    };
    expect(() =>
      executeOperations(plan, targets, () => {
        throw new Error("Undo unavailable.");
      }),
    ).toThrow("Undo unavailable.");
    expect(source.children).toEqual([a, b, remaining]);
    expect(destination.children).toEqual([]);
    expect(destination.getPluginData?.(archiveMetadataKey)).toBe("");
    const undo = vi.fn();
    expect(executeOperations(plan, targets, undo)).toBe(2);
    expect(destination.children?.map(({ id }) => id)).toEqual([a.id, b.id]);
    expect(destination.getPluginData?.(archiveMetadataKey)).toBe(
      archiveMetadataValue(destination.id),
    );
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it("refuses an unavailable archive marker or rolls back a partially written marker before moving a family", () => {
    for (const failure of ["unavailable", "ignored", "partial"]) {
      const source = container("1:1");
      const destination = container("2:1");
      const family = layer("1:2");
      source.insertChild?.(0, family);
      const insert = vi.spyOn(destination, "insertChild");
      const write = destination.setPluginData;
      if (failure === "unavailable") destination.setPluginData = undefined;
      else if (failure === "ignored") destination.setPluginData = () => {};
      else {
        destination.setPluginData = (key, value) => {
          write?.(key, value);
          if (value) throw new Error("Injected archive metadata error.");
        };
      }
      const plan: PlanV1 = {
        ...createPlan(snapshotFixture(), "archive", {}),
        operations: [
          {
            after: { parentId: destination.id },
            before: { bounds, index: 0, parentId: source.id },
            id: family.id,
            kind: "archive",
          },
        ],
      };
      const targets = new Map([source, family, destination].map((node) => [node.id, node]));
      const commit = vi.fn();
      expect(() => executeOperations(plan, targets, commit)).toThrow(/save archive metadata/);
      expect(insert).not.toHaveBeenCalled();
      expect(commit).not.toHaveBeenCalled();
      expect(family.parent).toBe(source);
      expect(destination.getPluginData?.(archiveMetadataKey)).toBe("");
    }
  });
});
