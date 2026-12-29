#!/usr/bin/env node
import { Command, CommanderError } from "commander";

import { formatError } from "../../shared/helpers.ts";
import { writeCommandReport } from "../../shared/logger/command-report.ts";
import { readManifest } from "./manifest.ts";
import { resolveTokens } from "./resolve.ts";

try {
  await new Command("devtools tokens validate")
    .description("Validate the supported DTCG token types across every resolver context")
    .requiredOption("--config <path>", "Token manifest path")
    .requiredOption("--input <path>", "DTCG resolver document")
    .exitOverride()
    .action(({ config, input }: { config: string; input: string }) => {
      readManifest(config);
      const contexts = resolveTokens(input).map(({ context, tokens }) => ({
        context,
        tokens: tokens.size,
      }));
      if (!writeCommandReport({ contexts, valid: true })) {
        process.stdout.write(`Validated ${contexts.length} resolver context(s).\n`);
      }
    })
    .parseAsync();
} catch (error) {
  if (!(error instanceof CommanderError)) {
    const message = formatError(error);
    writeCommandReport({ error: message, valid: false });
    process.stderr.write(`${message}\n`);
  }
  process.exitCode = error instanceof CommanderError ? error.exitCode : 1;
}
