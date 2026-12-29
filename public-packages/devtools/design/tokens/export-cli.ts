#!/usr/bin/env node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Command, CommanderError } from "commander";

import { formatError } from "../../shared/helpers.ts";
import { writeCommandReport } from "../../shared/logger/command-report.ts";
import { buildExport } from "./export.ts";
import { writeOutputs } from "./outputs.ts";
import { resolveTokens } from "./resolve.ts";
import { semanticResolverFile } from "./semantic.ts";

try {
  await new Command("devtools tokens export")
    .description("Export authored CSS as a DTCG resolver and token sources")
    .requiredOption("--config <path>", "Token manifest path")
    .requiredOption("--out <directory>", "Directory for generated token documents")
    .exitOverride()
    .action(({ config, out }: { config: string; out: string }) => {
      const result = buildExport(config);
      const scratch = mkdtempSync(join(tmpdir(), "dtcg-export-"));
      let contexts: number;
      let semantic: { resolver: string; contexts: number } | undefined;
      try {
        writeOutputs(scratch, result.files);
        contexts = resolveTokens(join(scratch, result.resolver)).length;
        if (result.profile.semantic !== undefined) {
          const resolver = semanticResolverFile;
          semantic = { contexts: resolveTokens(join(scratch, resolver)).length, resolver };
        }
      } finally {
        rmSync(scratch, { force: true, recursive: true });
      }
      const changed = writeOutputs(out, result.files, { protectedFiles: result.inputFiles });
      const report = {
        changed,
        contexts,
        paths: result.ownership.length,
        resolver: result.resolver,
        ...(semantic && { semantic }),
      };
      if (!writeCommandReport(report)) {
        process.stdout.write(
          `Exported ${report.paths} paths across ${contexts} contexts to ${report.resolver}.\n`,
        );
        if (semantic)
          process.stdout.write(
            `Exported semantic colors for ${semantic.contexts} contexts to ${semantic.resolver}.\n`,
          );
      }
    })
    .parseAsync();
} catch (error) {
  if (!(error instanceof CommanderError)) process.stderr.write(`${formatError(error)}\n`);
  process.exitCode = error instanceof CommanderError ? error.exitCode : 1;
}
