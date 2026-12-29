#!/usr/bin/env node

/**
 * Rename every directory under a root to kebab-case and rewrite relative
 * imports that point at those directories.
 *
 * Files inside those directories stay as they are. `Button/Button.tsx` becomes
 * `button/Button.tsx`.
 *
 * Usage:
 *   pnpm exec devtools check kebab-folders <directory> [--dry-run] [--search <dir>]
 *   pnpm exec devtools check kebab-folders --root <directory> [--dry-run] [--search <dir>]
 */

import path from "node:path";

import { Command } from "commander";

import { createConsoleUI } from "../../shared/logger/console-ui.ts";
import { repoRoot } from "../../shared/repository/repository.ts";
import { applyRenamePlan } from "./apply.ts";
import { buildRenamePlan } from "./plan.ts";

const log = createConsoleUI("kebab-folders");

function parseArgs(argv: string[]) {
  const cli: Command = new Command("devtools check kebab-folders")
    .description("Rename directories to kebab-case and update references")
    .argument("[directory]", "Root whose child directories are renamed")
    .option("--root <directory>", "Select the root instead of a positional directory")
    .option("--search <directory>", "Search for references within this directory", repoRoot)
    .option("--dry-run", "Show the changes without writing files")
    .parse(argv, { from: "user" });
  const { root, search, dryRun } = cli.opts<{ root?: string; search: string; dryRun?: boolean }>();
  if (root !== undefined && cli.args.length)
    cli.error("Pass the directory either as an argument or with --root, not both");
  const directory = root ?? cli.args[0];
  if (!directory || !search) cli.error("Provide a nonempty directory");
  return { dryRun, root: path.resolve(directory), search: path.resolve(search) };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const plan = buildRenamePlan(options.root, options.search, import.meta.filename);

  log.info(`${options.dryRun ? "Would rename" : "Renaming"} ${plan.renames.length} directories`);
  for (const rename of plan.renames) {
    log.info(`  ${path.relative(options.root, rename.directory)} -> ${rename.nextName}`);
  }
  log.info(`${options.dryRun ? "Would update" : "Updating"} ${plan.edits.length} files`);

  if (!options.dryRun) applyRenamePlan(plan);
}

if (import.meta.main) {
  try {
    main();
  } catch (error) {
    log.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
