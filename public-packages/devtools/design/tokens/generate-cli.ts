#!/usr/bin/env node
import { Command, CommanderError } from "commander";

import { formatError } from "../../shared/helpers.ts";
import { writeCommandReport } from "../../shared/logger/command-report.ts";
import { generateTokens } from "./generate.ts";
import { manageTokens } from "./managed.ts";

interface Options {
  check?: boolean;
  config: string;
  input?: string;
  managed?: boolean;
  out?: string;
}

async function generate({ config, input, out, managed, check }: Options) {
  if (managed && (input !== undefined || out !== undefined)) {
    throw new Error("--managed uses the manifest's paths. Omit --input and --out.");
  }
  const report = managed
    ? await manageTokens(config, check)
    : input && out
      ? generateTokens({ check, config, input, out })
      : undefined;
  if (!report) throw new Error("Provide --input and --out to generate isolated candidates.");
  if (!writeCommandReport(report)) {
    const action = check ? "Checked" : "Generated";
    process.stdout.write(`${action} ${report.changed.length} changed token output(s).\n`);
  }
  if (check && report.changed.length) {
    for (const file of report.changed) process.stderr.write(`Stale token output: ${file}\n`);
    process.exitCode = 1;
  }
}

try {
  await new Command("devtools tokens generate")
    .description(
      "Generate or check isolated candidate or manifest-managed CSS and TypeScript outputs",
    )
    .requiredOption("--config <path>", "Token manifest path")
    .option("--input <resolver>", "Local DTCG resolver document for candidate generation")
    .option("--out <directory>", "Directory for isolated candidate outputs")
    .option("--managed", "Regenerate the manifest's declared generated files")
    .option("--check", "Fail on stale outputs without writing")
    .exitOverride()
    .action(generate)
    .parseAsync();
} catch (error) {
  if (!(error instanceof CommanderError)) process.stderr.write(`${formatError(error)}\n`);
  process.exitCode = error instanceof CommanderError ? error.exitCode : 1;
}
