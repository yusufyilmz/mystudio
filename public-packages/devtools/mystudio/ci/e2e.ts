import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

import { affectedJourneys, localChanges } from "../../ci/affected.ts";

export { localChanges };

const groups = {
  billing: ["studio/billing", "studio/companion", "edit"],
  calendar: ["calendar"],
  fitness: ["studio/fitness[.]spec"],
  jobs: ["studio/jobs", "studio/companion"],
  pageforge: [
    "studio/pageforge",
    "edit",
    "portfolio",
    "examples",
    "home",
    "studio/portfolios",
    "studio/companion",
  ],
};

// Only output literal directories and validated spec names. Never interpolate a PR path into a shell.
export function studioFilter(paths: readonly string[], exists = existsSync) {
  const selected = affectedJourneys(
    paths,
    {
      feature: /^apps\/devstudio\/src\/features\/([^/]+)\//,
      groups,
      spec: /^apps\/devstudio\/uitests\/e2e\/([a-z0-9/-]+)[.]spec[.]tsx?$/,
      specName: (name) => `${name}[.]spec`,
    },
    exists,
  );
  return selected.length ? `uitests/e2e/(${selected.join("|")})` : "";
}

function run(...args: string[]) {
  const result = spawnSync("pnpm", args, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (import.meta.main) {
  const args = process.argv.slice(2).filter((value) => value !== "--");
  if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage: devtools e2e [--affected] [--list] [Playwright filters]");
    console.log(
      "Use --affected for local changes since origin/main. Use --list to preview without building.",
    );
    process.exit(0);
  }
  const filter = args.includes("--affected") ? studioFilter(localChanges(process.cwd())) : "";
  console.log("Studio journeys:", filter || "full suite");
  if (args.includes("--list")) process.exit(0);
  process.env.PLAYWRIGHT_SKIP_BROWSER_GC = "1";
  run("setup:e2e");
  run("--filter", "devstudio", "build:e2e");
  run(
    "--filter",
    "devstudio",
    "test:e2e",
    ...(filter ? [filter] : []),
    ...args.filter((value) => value !== "--affected"),
  );
}
