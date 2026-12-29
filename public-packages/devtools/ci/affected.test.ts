import { execFileSync } from "node:child_process";

import { describe, expect, it } from "vitest";

import { project } from "../agents/skills/fixture.ts";
import { affectedJourneys, localChanges } from "./affected.ts";

const rules = {
  feature: /^src\/features\/([^/]+)\//,
  groups: { gallery: ["open", "browse"] },
  spec: /^tests\/(.+)[.]spec[.]ts$/,
  specPath: (name: string) => `tests/${name}.spec.ts`,
};

describe("affected browser journeys", () => {
  it("combines, sorts and deduplicates selected journeys", () => {
    expect(
      affectedJourneys(
        [
          "README.md",
          "docs/topic.md",
          "src/features/gallery/Card.tsx",
          "tests/open.spec.ts",
          "tests/cart.spec.ts",
        ],
        rules,
        () => true,
      ),
    ).toEqual(["browse", "cart", "open"]);
  });

  it("keeps full coverage when any input is ambiguous or missing", () => {
    for (const path of [
      "src/layout.tsx",
      "src/features/constructor/X.ts",
      "tests/../unsafe.spec.ts",
      "tests/.*.spec.ts",
      "tests/missing.spec.ts",
    ]) {
      expect(
        affectedJourneys(
          ["src/features/gallery/View.tsx", path],
          rules,
          (p) => !p.includes("missing"),
        ),
      ).toEqual([]);
    }
    expect(affectedJourneys(["src/features/gallery/View.tsx"], rules, () => false)).toEqual([]);
    expect(affectedJourneys([], rules)).toEqual([]);
  });

  it("includes committed, staged, unstaged and untracked paths", ({ onTestFinished }) => {
    const f = project();
    onTestFinished(f.cleanup);
    const git = (...args: string[]) => execFileSync("git", args, { cwd: f.root, stdio: "pipe" });
    const commit = () =>
      git(
        "-c",
        "user.name=Fixture",
        "-c",
        "user.email=ci@example.test",
        "-c",
        "commit.gpgsign=false",
        "commit",
        "-qm",
        "fixture",
      );
    git("init", "-q");
    f.write("edited", "original");
    git("add", "edited");
    commit();
    git("branch", "base");
    f.write("committed", "content");
    git("add", "committed");
    commit();
    f.write("edited", "updated");
    f.write("staged", "content");
    git("add", "staged");
    f.write("new file", "content");
    expect(localChanges(f.root, "base").sort()).toEqual([
      "committed",
      "edited",
      "new file",
      "staged",
    ]);
    expect(localChanges(f.root, "missing")).toEqual([]);
  });
});
