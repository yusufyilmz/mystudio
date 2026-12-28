import path from "node:path";

import { Command } from "commander";

import { runSkills } from "../../checks/check-skills.ts";
import { formatError, setFailure } from "../../shared/helpers.ts";
import { logError } from "../../shared/logger/log.ts";
import { workspace } from "../dashboard/inventory.ts";
import { skillCommandDescriptions } from "./command-descriptions.ts";
import { type InstallOptions, installSkills } from "./install.ts";
import { registerSkillManagement, runExternalInstall } from "./management-cli.ts";
import { scaffoldSkill } from "./scaffold.ts";
import { symlinkSkills } from "./symlink.ts";

type CliInstallOptions = InstallOptions & {
  root: string;
  source?: string;
  skill?: string[];
  agent?: string[];
  global?: boolean;
  yes?: boolean;
};

const program = new Command("devtools skills").description(
  "List, manage, install, scaffold, validate and link skills",
);

program
  .command("install")
  .description(skillCommandDescriptions.install)
  .argument("[names...]", "Skills to install. Leave out to see the available names")
  .option("--root <path>", "Repository root", process.cwd())
  .option("--dry-run", "Print files without writing them")
  .option("--update", "Replace shared files in all installed, enabled skills. Omit names")
  .option("--force", "Replace shared files that differ. Never replaces references/host.md")
  .option("--source <source>", "External Git source")
  .option("--skill <names...>", "Exact external skill names")
  .option("--agent <ids...>", "External target agent IDs")
  .option("--global", "Install external skills in User scope")
  .option("--yes", "Confirm the external installation")
  .action(async (names: string[], options: CliInstallOptions) => {
    try {
      if (options.source !== undefined) {
        if (names.length || options.update || options.force)
          throw new Error(
            "Cannot combine external --source with shared names, --update or --force.",
          );
        await runExternalInstall(
          workspace(options.root),
          {
            agents: options.agent,
            scope: options.global ? "global" : "project",
            skills: options.skill ?? [],
            source: options.source,
          },
          options,
        );
      } else {
        if (options.skill || options.agent || options.global || options.yes)
          throw new Error("External installation options require --source.");
        if (installSkills(path.resolve(options.root), names, options) !== 0) setFailure();
      }
    } catch (error) {
      logError(formatError(error));
      setFailure();
    }
  });

program
  .command("symlink")
  .description(skillCommandDescriptions.symlink)
  .option("--root <path>", "Repository root", process.cwd())
  .option("--dry-run", "Print links without creating them")
  .action((options: { dryRun?: boolean; root: string }) => {
    try {
      const code = symlinkSkills(path.resolve(options.root), options.dryRun ?? false);
      if (code !== 0) setFailure();
    } catch (error) {
      logError(formatError(error));
      setFailure();
    }
  });

program
  .command("validate")
  .description(skillCommandDescriptions.validate)
  .allowUnknownOption()
  .allowExcessArguments()
  .helpOption(false)
  .action(async (_, command: Command) => {
    process.exitCode = await runSkills(command.args);
  });

program
  .command("scaffold")
  .description(skillCommandDescriptions.scaffold)
  .argument("<name>", "Kebab-case skill name")
  .option("-d, --description <text>", "Skill description")
  .option("--root <path>", "Repository root", process.cwd())
  .option("--dry-run", "Print files without writing them")
  .action((name: string, options: { description?: string; dryRun?: boolean; root: string }) => {
    try {
      const code = scaffoldSkill(
        path.resolve(options.root),
        name,
        options.description,
        options.dryRun ?? false,
      );
      if (code !== 0) setFailure();
    } catch (error) {
      logError(formatError(error));
      setFailure();
    }
  });

registerSkillManagement(program);

await program.parseAsync();
