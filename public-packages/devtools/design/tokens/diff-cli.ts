#!/usr/bin/env node
import { readFileSync } from "node:fs";

import { Command, CommanderError } from "commander";

import { formatError } from "../../shared/helpers.ts";
import { writeCommandReport } from "../../shared/logger/command-report.ts";
import { diffTokens } from "./diff.ts";
import { compareFigmaSnapshot } from "./figma-snapshot.ts";
import { resolveTokens } from "./resolve.ts";

try {
  await new Command("devtools tokens diff")
    .description("Compare authored aliases and resolved values against scoped CSS tokens")
    .requiredOption("--config <path>", "Token manifest path")
    .requiredOption("--input <resolver>", "Local DTCG resolver document")
    .option("--compiled-css <path>", "Also compare the independently compiled baseline stylesheet")
    .option("--figma <snapshot>", "Also compare an offline Figma variable snapshot")
    .exitOverride()
    .action(
      async ({
        config,
        input,
        compiledCss,
        figma,
      }: {
        config: string;
        input: string;
        compiledCss?: string;
        figma?: string;
      }) => {
        const report = diffTokens(
          config,
          input,
          compiledCss === undefined ? undefined : readFileSync(compiledCss, "utf8"),
        );
        const figmaReport =
          figma === undefined
            ? undefined
            : await compareFigmaSnapshot(
                figma,
                resolveTokens(input).flatMap(({ context, tokens }) =>
                  [...tokens].map(([path, { alias, type, value }]) => ({
                    alias,
                    context,
                    path,
                    type,
                    value,
                  })),
                ),
              );
        if (!writeCommandReport({ ...report, ...(figmaReport && { figma: figmaReport }) })) {
          process.stdout.write(
            `Compared ${report.compared} tokens across ${report.contexts} contexts. ${report.differences.length} differences.\n`,
          );
        }
        for (const { path, context, kind } of report.differences.slice(0, 10)) {
          process.stderr.write(
            `${Object.entries(context)
              .map(([name, value]) => `${name}=${value}`)
              .join(", ")}: ${kind} ${path}\n`,
          );
        }
        if (figmaReport?.drift) {
          process.stderr.write(
            `Figma comparison has ${figmaReport.entries.length - figmaReport.counts.exactMatches - figmaReport.counts.exceptions} unmatched records. See --format json for locations and reasons.\n`,
          );
        }
        if (report.differences.length || figmaReport?.drift) process.exitCode = 1;
      },
    )
    .parseAsync();
} catch (error) {
  if (!(error instanceof CommanderError)) process.stderr.write(`${formatError(error)}\n`);
  process.exitCode = error instanceof CommanderError ? error.exitCode : 1;
}
