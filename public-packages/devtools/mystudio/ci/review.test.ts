import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { project } from "../../agents/skills/fixture.ts";
import { studioFilter } from "./e2e.ts";
import { classifyReview, reviewSelection, storybookPush } from "./review.ts";

describe("review selection", () => {
  it("limits known Studio features and keeps unknown dependencies covered", () => {
    const filter = studioFilter(
      [
        "apps/devstudio/src/features/calendar/Calendar.tsx",
        "apps/devstudio/uitests/e2e/studio/fitness.spec.ts",
      ],
      () => true,
    );
    expect(filter).not.toBe("");
    const match = new RegExp(filter);
    expect(match.test("uitests/e2e/calendar/my-calendar.spec.ts")).toBe(true);
    expect(match.test("uitests/e2e/studio/fitness.spec.ts")).toBe(true);
    expect(match.test("uitests/e2e/studio/login/login.spec.ts")).toBe(false);
    expect(studioFilter(["apps/devstudio/uitests/e2e/edit/gone.spec.ts"], () => false)).toBe("");
    expect(
      studioFilter(["apps/devstudio/src/features/jobs/Foo.tsx", "packages/config/index.ts"]),
    ).toBe("");
    expect(studioFilter([])).toBe("");
  });
  const all = { chromatic: true, health: true, portfolio: true, storybook: true };
  it("skips extra work for guides alone, but considers the whole PR", () => {
    expect(classifyReview(["README.md", "docs/guides/setup.md"])).toEqual({
      chromatic: false,
      health: false,
      portfolio: false,
      storybook: false,
    });
    expect(classifyReview(["docs/setup.md", "public-packages/ui/src/button/Button.tsx"])).toEqual(
      all,
    );
  });
  it("selects only the affected fixtures and previews", () => {
    expect(classifyReview(["apps/devportfolio/page.tsx"])).toEqual({
      chromatic: false,
      health: true,
      portfolio: true,
      storybook: false,
    });
    expect(classifyReview(["apps/storybook-app/.storybook/main.ts"])).toEqual({
      ...all,
      portfolio: false,
    });
    expect(classifyReview(["pnpm-lock.yaml"])).toEqual({ ...all, chromatic: false });
    for (const suffix of [
      "test.ts",
      "test.tsx",
      "figma.ts",
      "figma.batch.json",
      "figma.batch.ts",
      "md",
    ]) {
      expect(classifyReview([`public-packages/ui/src/button/Button.${suffix}`]).chromatic).toBe(
        false,
      );
    }
  });
  it("writes review outputs from the PR diff and honors a full rerun", ({ onTestFinished }) => {
    const f = project();
    onTestFinished(f.cleanup);
    const git = (...args: string[]) =>
      execFileSync("git", args, { cwd: f.root, encoding: "utf8" }).trim();
    git("init", "-q");
    const revision = (path: string) => {
      f.write(path, "example");
      git("add", path);
      git(
        "-c",
        "user.name=Fixture",
        "-c",
        "user.email=test@example.invalid",
        "-c",
        "commit.gpgsign=false",
        "commit",
        "-qm",
        "fixture",
      );
      return git("rev-parse", "HEAD");
    };
    const base = revision("README.md");
    const guide = revision("docs/guide.md");
    expect(reviewSelection(f.root, base, guide, false).health).toBe(false);
    expect(reviewSelection(f.root, base, guide, true)).toEqual({ ...all, journeys: "" });
    const calendar = revision("apps/devstudio/src/features/calendar/Calendar.tsx");
    expect(reviewSelection(f.root, guide, calendar, false).journeys).toContain("calendar");
    expect(reviewSelection(f.root, guide, calendar, true).journeys).toBe("");
    expect(reviewSelection(f.root, "invalid", calendar, false).journeys).toBe("");
    const portfolio = revision("apps/devportfolio/src/page.tsx");
    expect(reviewSelection(f.root, calendar, portfolio, false).journeys).toBe("skip");
    const manifest = "public-packages/ui/package.json";
    const version = (v: string, entry = "index.js") => {
      f.write(manifest, JSON.stringify({ main: entry, name: "fixture", version: v }));
      git("add", manifest);
      return revision("public-packages/ui/CHANGELOG.md");
    };
    const first = version("1.0.0");
    const next = version("2.0.0");
    expect(storybookPush(f.root, guide, first)).toBe(true);
    expect(storybookPush(f.root, first, next)).toBe(false);
    expect(storybookPush(f.root, base, guide)).toBe(false);
    expect(storybookPush(f.root, "invalid", next)).toBe(true);
    const changed = version("2.0.1", "updated.js");
    expect(storybookPush(f.root, next, changed)).toBe(true);
    const head = revision("apps/devstudio/page.tsx");
    const output = f.write("job output", "");
    execFileSync(
      process.execPath,
      [join(import.meta.dirname, "review.ts"), changed, head, "false", output],
      { cwd: f.root },
    );
    expect(readFileSync(output, "utf8").trim().split("\n").sort()).toEqual([
      "chromatic=false",
      "health=true",
      "journeys=",
      "portfolio=true",
      "storybook=false",
    ]);
  });

  it("keeps all checks on request or when the diff cannot be determined", () => {
    expect(classifyReview([])).toEqual(all);
    const complete = { ...all, journeys: "" };
    expect(reviewSelection(".", "invalid", "invalid", false)).toEqual(complete);
    expect(reviewSelection(".", "invalid", "invalid", true)).toEqual(complete);
  });
});
