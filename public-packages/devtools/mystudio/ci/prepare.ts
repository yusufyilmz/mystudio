import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";

import { changedPaths, classifyChanges } from "./changes.ts";
import { studioFilter } from "./e2e.ts";
import { classifyReview, isVersionRelease, storybookPush } from "./review.ts";

type Task = { taskId: string; directory: string };

// One graph builds shared dependencies once. Limit test runners to two installations.
export function planTasks(tasks: Task[]) {
  const build: string[] = [];
  const tests = { apps: [] as string[], packages: [] as string[] };
  for (const { taskId, directory } of tasks) {
    if (taskId.endsWith("#transit")) continue;
    if (!/^(?:@[\w.-]+\/)?[\w][\w.-]*#(?:build|build-storybook|test)$/.test(taskId)) {
      throw new Error("Unexpected Turbo task in CI plan");
    }
    if (taskId.endsWith("#test")) {
      tests[directory.startsWith("apps/") ? "apps" : "packages"].push(taskId);
    } else build.push(taskId);
  }
  const matrix = Object.entries(tests)
    .filter(([, group]) => group.length)
    .map(([group, ids]) => ({ group, tasks: ids.join(" ") }));
  return { build: build.join(" "), matrix };
}

export function browserSelection(paths: string[], tasks: Task[], runE2E: boolean) {
  // A dependent app can need E2E even when no file under apps/ changed.
  const affected = new Set(
    tasks
      .filter((t) => t.taskId.endsWith("#test") || t.taskId.endsWith("#build"))
      .map((t) => t.directory),
  );
  return {
    portfolio: runE2E && affected.has("apps/devportfolio"),
    screenshots: paths.some((path) => path.startsWith("public-packages/ui/")),
    studio: runE2E && affected.has("apps/devstudio"),
  };
}

export function selectRange(cwd: string, base: string, head: string, pr: boolean) {
  try {
    const paths = changedPaths(cwd, base, head, pr);
    return { full: false, paths };
  } catch {
    // Includes first pushes, rewritten history and manual runs without a base.
    return { full: true, paths: [] };
  }
}

export function selectInputs(
  cwd: string,
  base: string,
  head: string,
  pr: boolean,
  fullReview = false,
) {
  const range = selectRange(cwd, base, head, pr);
  const full = range.full || fullReview;
  const release =
    range.full ||
    range.paths.some(
      (path) =>
        path.startsWith(".changeset/") || /^public-packages\/[^/]+\/package\.json$/.test(path),
    );
  const packages =
    release ||
    range.paths.some(
      (path) =>
        path.startsWith("public-packages/") ||
        path.startsWith(".github/actions/setup-workspace/") ||
        [
          ".nvmrc",
          "package.json",
          "pnpm-lock.yaml",
          "pnpm-workspace.yaml",
          ".github/workflows/ci.yml",
          ".github/workflows/publish.yml",
        ].includes(path),
    );
  // Changesets and public package guides can be release inputs even when they are Markdown.
  const docsOnly =
    !full &&
    !packages &&
    range.paths.length > 0 &&
    range.paths.every((path) => path.endsWith(".md") || /^docs\/.*\.mdx$/.test(path));
  const releaseOnly = !pr && !full && isVersionRelease(cwd, base, head, range.paths);
  return { docsOnly, full, packages, paths: range.paths, release, releaseOnly };
}

function affectedTasks(base: string, head: string, all: boolean): Task[] {
  const graph = execFileSync(
    "pnpm",
    [
      "exec",
      "turbo",
      "run",
      "build",
      "build-storybook",
      "test",
      "--dry=json",
      // Use only committed changes in the event range, even if installation wrote files.
      ...(all ? [] : [`--filter=...[${base}...${head}]`]),
    ],
    {
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
    },
  );
  return JSON.parse(graph).tasks;
}

if (import.meta.main) {
  const [base = "", head, output, mode] = process.argv.slice(2);
  if (!head || !output) throw new Error("Expected head and GitHub output path");
  const cwd = process.cwd();
  const pr = process.env.GITHUB_EVENT_NAME === "pull_request";
  const { docsOnly, paths, full, packages, release, releaseOnly } = selectInputs(
    cwd,
    base,
    head,
    pr,
    process.env.FULL_REVIEW === "true",
  );
  if (mode === "--release-only") {
    appendFileSync(output, `releaseOnly=${releaseOnly}\n`);
    process.exit(0);
  }
  const checksOnly = docsOnly || releaseOnly;
  const tasks = checksOnly ? [] : affectedTasks(base, head, full);
  const { build, matrix } = planTasks(tasks);
  const review = classifyReview(full ? [] : paths);
  const site = build.includes("storybook-app#build-storybook");
  const studio = build.includes("devstudio#build");
  const {
    studio: studioTests,
    portfolio,
    screenshots,
  } = browserSelection(checksOnly ? [] : paths, tasks, process.env.RUN_E2E === "true");
  const plan = {
    browser: studioTests || portfolio,
    build,
    chromatic: screenshots && review.chromatic,
    docsOnly,
    journeys: studioTests && !full ? studioFilter(paths) : "",
    matrix: JSON.stringify(matrix),
    packages,
    pages: site && storybookPush(cwd, base, head),
    portfolio,
    release,
    screenshots,
    site,
    studio: studio && (full || classifyChanges(paths).studio),
    studioTests,
  };
  for (const [name, value] of Object.entries(plan)) appendFileSync(output, `${name}=${value}\n`);
  console.log(plan);
}
