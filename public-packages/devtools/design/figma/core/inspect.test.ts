import { describe, expect, it } from "vitest";

import { inspect } from "./inspect.ts";
import { snapshotFixture } from "./snapshot.fixtures.ts";

describe("inspect", () => {
  it("reports selected descendants without exposing design text or variable values", () => {
    const snapshot = snapshotFixture();
    const [page, ...rest] = snapshot.nodes;
    const node = rest[0]!;
    const child = rest.find((candidate) => candidate.parentId === node.id);
    expect(child).toBeDefined();
    const focused = {
      ...snapshot,
      nodes: [page!, { ...node, text: "private content", visible: false }, ...rest.slice(1)],
      roots: [node.id],
    };
    const result = inspect(focused);
    expect(result.items.map((row) => row.id)).toEqual([node.id, child?.id]);
    expect(result.items.every((row) => row.hidden)).toBe(true);
    expect(result.items[0]?.url).toContain(encodeURIComponent(node.id));
    expect(JSON.stringify(result)).not.toContain("private content");
  });
});
