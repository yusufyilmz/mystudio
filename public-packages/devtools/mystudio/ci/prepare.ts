import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";

import { changedPaths, classifyChanges } from "./changes.ts";
import { classifyReview, reviewSelection, storybookPush } from "./review.ts";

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

export function browserSelection(paths: string[], tasks: Task[]) {
  // A dependent app can need E2E even when no file under apps/ changed.
  const affected = new Set(
    tasks
      .filter((t) => t.taskId.endsWith("#test") || t.taskId.endsWith("#build"))
      .map((t) => t.directory),
  );
  return {
    portfolio: affected.has("apps/devportfolio"),
    screenshots: paths.some((path) => path.startsWith("public-packages/ui/")),
    studio: affected.has("apps/devstudio"),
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

export function releaseInputs(cwd: string, base: string, head: string, pr: boolean) {
  const range = selectRange(cwd, base, head, pr);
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
  return { ...range, packages, release };
}

if (import.meta.main) {
  const [base = "", head, output] = process.argv.slice(2);
  if (!head || !output) throw new Error("Expected head and GitHub output path");
  const cwd = process.cwd();
  const pr = process.env.GITHUB_EVENT_NAME === "pull_request";
  const { paths, full, packages, release } = releaseInputs(cwd, base, head, pr);
  const requested = process.env.FULL_REVIEW === "true";
  const all = full || requested;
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
      ...(all ? [] : ["--affected"]),
    ],
    {
      encoding: "utf8",
      env: { ...process.env, TURBO_SCM_BASE: base, TURBO_SCM_HEAD: head },
      maxBuffer: 32 * 1024 * 1024,
    },
  );
  const { tasks } = JSON.parse(graph) as { tasks: Task[] };
  const { build, matrix } = planTasks(tasks);
  const review = pr
    ? reviewSelection(cwd, base, head, all)
    : { ...classifyReview(paths), journeys: "" };
  const site = build.includes("storybook-app#build-storybook");
  const studio = build.includes("devstudio#build");
  const { studio: studioTests, portfolio, screenshots } = browserSelection(paths, tasks);
  const plan = {
    browser: studioTests || portfolio,
    build,
    chromatic: screenshots && review.chromatic,
    health: review.health,
    journeys: review.journeys,
    matrix: JSON.stringify(matrix),
    packages,
    pages: site && storybookPush(cwd, base, head),
    portfolio,
    release,
    screenshots,
    site,
    studio: studio && (all || classifyChanges(paths).studio),
    studioTests,
  };
  for (const [name, value] of Object.entries(plan)) appendFileSync(output, `${name}=${value}\n`);
  console.log(plan);
}
