import { describe, expect, it } from "vitest";

import { knipFindings } from "./dependencies.ts";

describe("health dependencies", () => {
  it("reports Knip locations and grouped duplicate exports", () => {
    expect(
      knipFindings([
        {
          duplicates: [
            [
              { line: 3, name: "B" },
              { line: 5, name: "C" },
            ],
          ],
          exports: [{ line: 2, name: "A" }],
          file: "a.ts",
        },
      ]),
    ).toEqual(["a.ts:2 exports A", "a.ts:3 duplicates B", "a.ts:5 duplicates C"]);
  });
});
