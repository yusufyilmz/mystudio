import { describe, expect, it } from "vitest";

import { project } from "../../agents/skills/fixture.ts";
import { stagedLintFiles } from "./staged-files.ts";

describe("staged lint files", () => {
  it("uses the snapshot manifest and keeps the original paths of matching regular files", ({
    onTestFinished,
  }) => {
    const f = project();
    onTestFinished(f.cleanup);
    f.write(
      "package.json",
      JSON.stringify({
        "lint-staged": {
          "*.{ts,md}": ["biome check --write"],
          "*.mdx": ["markdownlint-cli2 --fix --no-globs"],
        },
      }),
    );
    for (const file of ["docs/[draft].mdx", "src/two words.ts", "README.md", "data.json"]) {
      f.write(file, "");
    }
    f.write("src/directory.ts/nested.txt", "");
    const paths = [
      "docs/[draft].mdx",
      "src/two words.ts",
      "src/deleted.ts",
      "src/directory.ts",
      "README.md",
      "data.json",
    ];

    expect(stagedLintFiles(f.root, paths, "biome")).toEqual(["src/two words.ts", "README.md"]);
    expect(stagedLintFiles(f.root, paths, "markdownlint-cli2")).toEqual(["docs/[draft].mdx"]);
  });
});
