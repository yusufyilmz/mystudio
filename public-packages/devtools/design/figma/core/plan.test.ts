import { describe, expect, it } from "vitest";

import { createPlan, parsePlan } from "./plan.ts";
import { snapshotFixture } from "./snapshot.fixtures.ts";

describe("Figma plan v1", () => {
  it("round trips a read-only preview", () => {
    const plan = createPlan(snapshotFixture(), "layout", { columns: 5 });
    expect(parsePlan(JSON.parse(JSON.stringify(plan)))).toEqual({ ...plan, historical: undefined });
  });

  it("rejects delete and arbitrary reparent operations", () => {
    const plan = createPlan(snapshotFixture(), "layout", {});
    for (const kind of ["delete", "reparent", "setProperty", "archive"]) {
      expect(() => parsePlan({ ...plan, operations: [{ id: "1:1", kind }] })).toThrow();
    }
  });
});
