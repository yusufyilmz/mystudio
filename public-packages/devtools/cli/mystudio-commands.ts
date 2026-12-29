import { resolve } from "node:path";

import type { Command } from "commander";

import { entry, forward } from "../shared/cli/commands.ts";
import type { OutputOptions } from "../shared/logger/presentation.ts";
import { repoRoot } from "../shared/repository/repository.ts";

/** MyStudio commands exist only in this checkout. Installed archives keep the generic tools. */
export function registerHostCommands(program: Command, output: OutputOptions = {}) {
  if (repoRoot !== resolve(import.meta.dirname, "../../..")) return;
  program.commandsGroup("MyStudio");
  forward(
    program,
    "e2e",
    "Build Studio with local fixtures and run all or affected browser journeys",
    entry("mystudio/ci/e2e", repoRoot),
    output,
  );
  forward(
    program,
    "fix:tailwind",
    "Canonicalize Tailwind classes in source files",
    entry("mystudio/fix-tailwind"),
    output,
  );
  forward(
    program,
    "publish",
    "Publish local Changesets releases or check npm archives",
    entry("mystudio/publish/cli", process.cwd()),
    output,
  );
  forward(program, "setup", "Prepare the Studio workspace", entry("mystudio/setup/cli"), output);
  forward(
    program,
    "verify:changeset",
    "Check that changesets cover each changed public package",
    entry("mystudio/ci/verify-changeset"),
    output,
  );
}
