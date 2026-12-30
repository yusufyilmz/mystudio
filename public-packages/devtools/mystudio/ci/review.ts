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

function versionBump(cwd: string, before: string, head: string, path: string) {
  const manifest = (sha: string) => {
    const contents = execFileSync("git", ["show", `${sha}:${path}`], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    const { version, ...rest } = JSON.parse(contents);
    return { rest, version };
  };
  const previous = manifest(before);
  const next = manifest(head);
  return (
    typeof next.version === "string" &&
    typeof previous.version === "string" &&
    next.version.localeCompare(previous.version, "en", { numeric: true }) > 0 &&
    isDeepStrictEqual(previous.rest, next.rest)
  );
}

// This only selects CI work. Publishing separately verifies the bot PR, merge SHA and versions.
export function isVersionRelease(cwd: string, before: string, head: string, paths: string[]) {
  const notes = paths.filter(
    (path) => /^\.changeset\/[^/.][^/]*\.md$/.test(path) && path !== ".changeset/README.md",
  );
  const manifests = paths.filter((path) => /^public-packages\/[^/]+\/package\.json$/.test(path));
  if (!notes.length || !manifests.length) return false;
  const changelogs = paths.filter((path) => /^public-packages\/[^/]+\/CHANGELOG\.md$/.test(path));
  if (notes.length + manifests.length + changelogs.length !== paths.length) return false;
  try {
    const remaining = execFileSync("git", ["ls-tree", "--name-only", head, "--", ...notes], {
      cwd,
    });
    return !remaining.length && manifests.every((path) => versionBump(cwd, before, head, path));
  } catch {
    return false;
  }
}

export function storybookPush(cwd: string, before: string, head: string) {
  try {
    const paths = changedPaths(cwd, before, head);
    const relevant = paths.filter((path) => {
      if (/^public-packages\/[^/]+\/CHANGELOG\.md$/.test(path)) return false;
      if (!/^public-packages\/[^/]+\/package\.json$/.test(path)) return true;
      return !versionBump(cwd, before, head, path);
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
