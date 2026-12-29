#!/usr/bin/env node
import { Command, CommanderError } from "commander";

import { formatError } from "../../shared/helpers.ts";
import { repoRoot } from "../../shared/repository/repository.ts";
import { generateDesign } from "./generate.ts";

async function generate(options: Parameters<typeof generateDesign>[0]) {
  if (!options.root.trim() || (options.check && options.dryRun))
    throw new Error("Provide a root directory and at most one of --check or --dry-run.");
  const result = await generateDesign(options);
  for (const warning of result.warnings) console.warn(warning);
  if (options.dryRun) process.stdout.write(result.output);
  else if (options.check && result.changed) {
    process.stderr.write(`${result.names} values are out of date. Rerun without --check.\n`);
    process.exitCode = 1;
  } else
    process.stdout.write(
      result.changed ? `Updated ${result.names}\n` : `Up to date: ${result.names}\n`,
    );
}

try {
  await new Command("devtools generate design")
    .description("Generate design tokens and validate the design guides.")
    .option("--root <path>", "Project root", repoRoot)
    .option("--dry-run", "Print the proposed guides without writing")
    .option("--check", "Report stale values without writing (exit 1)")
    .exitOverride()
    .action(generate)
    .parseAsync();
} catch (error) {
  // Commander has already printed usage errors. Reserve exit 1 for stale output.
  if (error instanceof CommanderError) process.exitCode = error.exitCode === 0 ? 0 : 2;
  else {
    process.stderr.write(`${formatError(error)}\n`);
    process.exitCode = 2;
  }
}
