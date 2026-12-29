#!/usr/bin/env node
import { Command, CommanderError } from "commander";

import { formatError } from "../../shared/helpers.ts";
import { writeCommandReport } from "../../shared/logger/command-report.ts";
import { auditTokens } from "./audit.ts";

try {
  await new Command("devtools tokens audit")
    .description("Inventory CSS custom properties and their source scopes")
    .requiredOption("--config <path>", "Token manifest path")
    .exitOverride()
    .action(({ config }: { config: string }) => {
      const report = auditTokens(config);
      if (!writeCommandReport(report)) {
        const { declarations, properties, files, multipleValues } = report.counts;
        process.stdout.write(
          `${declarations} declarations, ${properties} properties in ${files} stylesheets (${multipleValues} with multiple values).\n`,
        );
        if (report.ownership) {
          process.stdout.write(`${report.unclassified.length} unclassified properties.\n`);
        }
      }
      for (const { file, line, column, message } of report.issues) {
        const at = line === undefined ? file : `${file}:${line}:${column}`;
        process.stderr.write(`${at}: ${message}\n`);
      }
      if (report.issues.length) process.exitCode = 1;
    })
    .parseAsync();
} catch (error) {
  if (!(error instanceof CommanderError)) process.stderr.write(`${formatError(error)}\n`);
  process.exitCode = error instanceof CommanderError ? error.exitCode : 1;
}
