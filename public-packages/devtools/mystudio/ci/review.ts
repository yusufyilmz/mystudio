import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";

import { classifyChanges, isGuide } from "../../ci/affected.ts";
import { changedPaths, studioRules } from "./changes.ts";
import { studioFilter } from "./e2e.ts";

const all = { chromatic: true, health: true, portfolio: true, storybook: true };

export function classifyReview(paths: readonly string[]) {
  if (!paths.length) return all;
  // Use the same Chromatic filters on PRs and main, including deleted and renamed files.
  const chromatic = paths.some(
    (path) =>
      path === ".github/workflows/storybook.yml" ||
      path.startsWith("apps/storybook-app/.storybook/") ||
      (path.startsWith("public-packages/ui/src/") &&
        !/\.(?:test\.tsx?|figma\.ts|figma\.batch\.(?:ts|json)|md)$/.test(path)),
  );
  return {
    chromatic,
    health: paths.some((path) => !isGuide(path)),
    portfolio: classifyChanges(paths, {
      ...studioRules,
      app: "portfolio",
      appPaths: ["apps/devportfolio/", ...studioRules.appPaths],
    }).portfolio,
    storybook: classifyChanges(paths, {
      ...studioRules,
      app: "storybook",
      appPaths: ["apps/storybook-app/", "apps/devstudio/src/", "apps/devportfolio/src/"],
    }).storybook,
  };
}

export function reviewSelection(cwd: string, base: string, head: string, full: boolean) {
  const complete = { ...all, journeys: "" };
  if (full) return complete;
  try {
    const paths = changedPaths(cwd, base, head, true);
    const portfolioOnly =
      paths.length > 0 && paths.every((path) => path.startsWith("apps/devportfolio/"));
    return {
      ...classifyReview(paths),
      journeys: portfolioOnly ? "skip" : studioFilter(paths),
    };
  } catch {
    // Missing history must never silently drop review evidence.
    return complete;
  }
}

// Changesets consumes notes, writes changelogs and bumps versions. Only skip
// the site when the remaining manifest contents really are unchanged.
export function storybookPush(cwd: string, before: string, head: string) {
  try {
    const paths = changedPaths(cwd, before, head);
    const relevant = paths.filter((path) => {
      if (/^public-packages\/[^/]+\/CHANGELOG\.md$/.test(path)) return false;
      if (!/^public-packages\/[^/]+\/package\.json$/.test(path)) return true;
      const manifest = (sha: string) => {
        const contents = execFileSync("git", ["show", `${sha}:${path}`], {
          cwd,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
        });
        const { version: _version, ...rest } = JSON.parse(contents);
        return rest;
      };
      return !isDeepStrictEqual(manifest(before), manifest(head));
    });
    return !paths.length || (relevant.length > 0 && classifyReview(relevant).storybook);
  } catch {
    return true;
  }
}

if (import.meta.main) {
  const [base, head, full, output] = process.argv.slice(2);
  if (!base || !head || !output) throw new Error("Missing review arguments.");
  const selection =
    full === "push"
      ? { storybook: storybookPush(process.cwd(), base, head) }
      : reviewSelection(process.cwd(), base, head, full === "true");
  for (const [name, selected] of Object.entries(selection)) {
    appendFileSync(output, `${name}=${selected}\n`);
  }
}
