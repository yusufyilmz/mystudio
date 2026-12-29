import { describe, expect, it } from "vitest";

import { snapshotFixture } from "./snapshot.fixtures.ts";
import { parseSnapshot } from "./snapshot.ts";

describe("Figma snapshot v1", () => {
  it("round trips ordered roots, nested instances and aliases", () => {
    const snapshot = snapshotFixture();
    expect(parseSnapshot(JSON.parse(JSON.stringify(snapshot)))).toEqual(snapshot);
  });

  it.each([{ schemaVersion: 2 }, { nodes: [{ id: "1:1" }] }, { roots: ["1:1", "1:1"] }])(
    "rejects malformed or unknown data",
    (patch) => {
      expect(() => parseSnapshot({ ...snapshotFixture(), ...patch })).toThrow();
    },
  );

  it("rejects duplicate nodes, cycles and negative dimensions", () => {
    const snapshot = snapshotFixture();
    const [page, ...rest] = snapshot.nodes;
    expect(() => parseSnapshot({ ...snapshot, nodes: [...snapshot.nodes, page] })).toThrow();
    expect(() =>
      parseSnapshot({ ...snapshot, nodes: [{ ...page, parentId: "1:3" }, ...rest] }),
    ).toThrow();
    expect(() =>
      parseSnapshot({
        ...snapshot,
        nodes: [{ ...page, bounds: { height: 10, width: -1, x: 0, y: 0 } }, ...rest],
      }),
    ).toThrow();
  });
});
