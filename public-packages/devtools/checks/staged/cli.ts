import { spawnSync } from "node:child_process";

import { Command, Option } from "commander";

import { checkStagedSkills } from "../../agents/skills/changes.ts";
import { prepush } from "../../repository/pr/prepush.ts";
import { guards, hasScript, stagedPaths, withIndex } from "../../repository/pr/staged.ts";
import { runScript } from "../../shared/cli/run.ts";
import { configFile } from "../../shared/configs.ts";
import { repoRoot } from "../../shared/repository/repository.ts";
import { readSettings } from "../../shared/settings.ts";
import { sourceDepth } from "../conventions/check.ts";
import { isConventionConfig } from "../conventions/scope.ts";
import { fileBatches } from "../lint/file-batches.ts";
import { stagedLintFiles } from "../lint/staged-files.ts";
import { preview } from "../preview.ts";

function run(command: string, args: string[], cwd = repoRoot, env = process.env) {
  const result = spawnSync(command, args, { cwd, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed with exit ${result.status ?? 1}.`);
}

function lint(directory: string, files: string[], markdown: boolean) {
  for (const chunk of fileBatches(files)) {
    if (markdown) {
      const config = configFile(".markdownlint-cli2.jsonc", directory);
      run(
        "markdownlint-cli2",
        ["--config", config, "--no-globs", ...chunk.map((file) => `:${file}`)],
        directory,
      );
    } else {
      run(
        "biome",
        [
          "check",
          "--files-ignore-unknown=true",
          "--no-errors-on-unmatched",
          ...chunk.map((file) => `./${file}`),
        ],
        directory,
      );
    }
  }
}

function check(directory: string, paths: string[], task: string) {
  if (task === "skills") return checkStagedSkills(directory, paths);
  if (task === "conventions") {
    const roots = Object.keys(readSettings(directory).sourceFolders ?? {});
    const needed = paths.some((file) => isConventionConfig(file) || sourceDepth(file, roots) >= 0);
    const script = "check:conventions:errors";
    if (needed && hasScript(directory, script) && runScript(script, ["--root", directory]))
      throw new Error(`${script} failed.`);
    return;
  }
  if (task === "catalogs" || task === "agents") {
    if (guards(directory, paths)[task] && runScript(`check:${task}`, ["--root", directory])) {
      throw new Error(`check:${task} failed.`);
    }
    return;
  }
  if (task === "biome") return lint(directory, stagedLintFiles(directory, paths, "biome"), false);
  if (task === "markdown")
    return lint(directory, stagedLintFiles(directory, paths, "markdownlint-cli2"), true);
}

const stagedTasks = ["biome", "markdown", "skills", "catalogs", "conventions", "agents"];

type Options = {
  changed?: string;
  dryRun?: boolean;
  fix?: boolean;
  hook?: string;
  list?: boolean;
  precommit?: boolean;
  stagedRoot?: string;
};

function main(tasks: string[], options: Options) {
  if (options.changed !== undefined) {
    if (!options.changed || !tasks.length)
      throw new Error("Provide a base ref and one or more root scripts with --changed.");
    return prepush(tasks, { ...options, dryRun: options.dryRun || options.list });
  }
  if (options.hook) throw new Error("--hook requires --changed.");
  const [task] = tasks;
  if (tasks.length > 1) throw new Error("Choose one staged check at a time.");
  if (task && !stagedTasks.includes(task)) {
    throw new Error(`Unknown staged check '${task}'. Choose from ${stagedTasks.join(", ")}.`);
  }
  if (options.fix && task) throw new Error("--fix runs the full staged check group.");

  const group = options.fix || options.precommit ? "//#check:precommit:tasks" : "//#check:tasks";
  if (options.list || options.dryRun) return preview(group);
  let paths = stagedPaths();
  if (!paths.length) {
    console.info("Nothing staged");
    return;
  }
  if (options.fix) {
    const status = runScript("lint:staged");
    if (status !== 0) return status;
    paths = stagedPaths();
    if (!paths.length) return;
  }
  if (options.stagedRoot && task) return check(options.stagedRoot, paths, task);
  withIndex((root) => {
    if (task) return check(root, paths, task);
    run("turbo", ["run", group, "--env-mode=loose"], repoRoot, {
      ...process.env,
      STAGED_CHECK_ROOT: root,
    });
  });
}

try {
  new Command("devtools check")
    .description("Check the staged Git snapshot or run root scripts against a Git ref")
    .argument("[tasks...]", "Root scripts with --changed, or one staged check")
    .option("--staged", "Check the staged Git snapshot (default)")
    .addOption(
      new Option("--changed <ref>", "Run affected root scripts against a base ref").conflicts([
        "staged",
        "fix",
        "precommit",
        "stagedRoot",
      ]),
    )
    .option("--fix", "Run lint-staged once before the remaining staged checks")
    .option("--hook <remote>", "Read the pushed refs from Git on stdin")
    .addOption(
      new Option("--staged-root <directory>", "Use an existing Git snapshot for one task").env(
        "STAGED_CHECK_ROOT",
      ),
    )
    .addOption(new Option("--precommit", "Skip lint after lint-staged has run").hideHelp())
    .option("--dry-run", "Show the selected checks without running them")
    .option("--list", "Show the configured tasks without executing them")
    .action((tasks, options) => {
      process.exitCode = main(tasks, options) ?? 0;
    })
    .parse();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
