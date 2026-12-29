import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { rewriteSource } from "./rewrite.ts";

const root = resolve("fixture");
const file = join(root, "packages/demo/index.ts");
const context = {
  prefixes: ["packages/demo/src"],
  relativeNames: new Map([
    ["UserCard", "user-card"],
    ["UserCard/IconSet", "icon-set"],
  ]),
  renamedDirectories: new Map([
    [join(root, "packages/demo/src/UserCard"), "user-card"],
    [join(root, "packages/demo/src/UserCard/IconSet"), "icon-set"],
  ]),
};

describe("rewriteSource", () => {
  it("updates dynamic imports and Markdown references while preserving package specifiers", () => {
    const source = [
      'const badge = import("./src/UserCard/IconSet/Badge");',
      'import "widgets/UserCard/IconSet";',
      "[Badge](./src/UserCard/IconSet/Badge.ts)",
      "`packages/demo/src/UserCard/IconSet/Badge.ts`",
    ].join("\n");

    expect(rewriteSource(source, file, context)).toBe(
      [
        'const badge = import("./src/user-card/icon-set/Badge");',
        'import "widgets/UserCard/IconSet";',
        "[Badge](./src/user-card/icon-set/Badge.ts)",
        "`packages/demo/src/user-card/icon-set/Badge.ts`",
      ].join("\n"),
    );
  });

  it("returns null when no path requires a change", () => {
    expect(
      rewriteSource('import "./unchanged";\nimport "widgets/UserCard";', file, context),
    ).toBeNull();
  });
});
