import { describe, expect, it } from "vitest";

import { bundle } from "./bundle.ts";

describe("health project", () => {
  it("skips absent builds and compares distinct builds against the previous size", () => {
    expect(bundle().status).toBe("skipped");
    const first = bundle({ bytes: 1000, id: "a" });
    const larger = bundle({ bytes: 1200, id: "b" }, first);
    expect(larger.status).toBe("review");
    expect(bundle({ bytes: 1200, id: "b" }, larger).status).toBe("review");
    expect(bundle({ bytes: 1210, id: "c" }, larger).status).toBe("pass");
  });
});
