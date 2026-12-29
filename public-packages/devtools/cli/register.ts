import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import type { Command } from "commander";

import { skillCommandDescriptions } from "../agents/skills/command-descriptions.ts";
import { addHelpCommand, entry, extension, forward } from "../shared/cli/commands.ts";
import { checkDescriptions } from "../shared/cli/help.ts";
import type { OutputOptions } from "../shared/logger/presentation.ts";

export interface Subcommand {
  args?: readonly string[];
  /** Set when the command works on the caller's directory instead of the repository. */
  cwd?: string;
  description: string;
  module: string;
}

export interface CommandGroup {
  description: string;
  name: string;
  subcommands: Record<string, Subcommand>;
}

// Checks with their own group entries; they are not listed as standalone checks.
const groupedChecks = new Set(["staged", "verify", "health", "kebab-folders", "scripts"]);
let groups: CommandGroup[] = [];

/** Groups from the last registerCommands call, with their nested commands, for the generated catalog. */
export function commandGroups(): readonly CommandGroup[] {
  return groups;
}

/** The first word selects a subcommand. Other arguments go to the fallback, which owns its own help. */
function group(
  program: Command,
  output: OutputOptions,
  name: string,
  description: string,
  subcommands: Record<string, Subcommand>,
  fallback?: string,
) {
  groups.push({ description, name, subcommands });
  const routes = new Map(
    Object.entries(subcommands).map(([sub, { args: prefix, module, cwd }]) => {
      const run = entry(module, cwd);
      const invoke: typeof run = (args, display) => run([...(prefix ?? []), ...args], display);
      return [sub, invoke];
    }),
  );
  const fallbackRun = fallback ? entry(fallback) : undefined;
  const list = () =>
    Object.entries(subcommands)
      .map(([sub, { description: text }]) => `  ${sub.padEnd(18)}${text}`)
      .join("\n");
  forward(
    program,
    name,
    description,
    (args, display) => {
      const route = args[0] === undefined ? undefined : routes.get(args[0]);
      if (route) return route(args.slice(1), display);
      const help = args[0] === "--help" || args[0] === "-h";
      if (fallbackRun && !help) return fallbackRun(args, display);
      if (fallbackRun && help) {
        process.stdout.write(
          `Usage: devtools ${name} [command] [options]\n\n${description}\n\nCommands:\n${list()}\n`,
        );
        return 0;
      }
      process.stdout.write(`Usage: devtools ${name} <command>\n\nCommands:\n${list()}\n`);
      return help ? 0 : 1;
    },
    output,
  );
}

export function registerCommands(program: Command, output: OutputOptions = {}) {
  groups = [];
  const register = (name: string, description: string, module = `${name}/cli`, cwd?: string) =>
    forward(program, name, description, entry(module, cwd), output);

  program.commandsGroup("Project tools");
  addHelpCommand(program, output);
  group(
    program,
    output,
    "check",
    "Check the Git index with --staged or run affected scripts with --changed=<ref>",
    {
      health: { description: "Collect maintenance reports", module: "checks/health/cli" },
      "kebab-folders": {
        cwd: process.cwd(),
        description: "Rename folders and update references",
        module: "checks/kebab-folders/cli",
      },
      scripts: { description: "List and run the host check scripts", module: "checks/scripts/cli" },
      verify: {
        description: "Check, typecheck and test affected code",
        module: "checks/verify/cli",
      },
      ...standaloneChecks(),
    },
    "checks/staged/cli",
  );
  group(
    program,
    output,
    "generate",
    "Generate catalogs, exports, types, agent guides and DESIGN.md values",
    {
      agents: {
        description: "Generate the repository agent guide",
        module: "agents/instructions/cli",
      },
      catalog: { description: "Generate package catalogs", module: "generators/catalog/cli" },
      design: {
        description: "Generate DESIGN.md tokens and validate the guide",
        module: "generators/design/cli",
      },
      exports: {
        description: "Fill package exports from source folders",
        module: "generators/exports/cli",
      },
      types: {
        description: "Generate types from local Supabase with Biome",
        module: "generators/typegen/cli",
      },
    },
  );
  group(program, output, "tokens", "Audit, export and compare shared design tokens", {
    audit: {
      cwd: process.cwd(),
      description: "Inventory CSS custom properties and their source scopes",
      module: "design/tokens/audit-cli",
    },
    diff: {
      cwd: process.cwd(),
      description: "Compare authored aliases and resolved token values",
      module: "design/tokens/diff-cli",
    },
    export: {
      cwd: process.cwd(),
      description: "Export scoped DTCG token sources and their resolver",
      module: "design/tokens/export-cli",
    },
    generate: {
      cwd: process.cwd(),
      description: "Generate or check CSS and TypeScript token outputs",
      module: "design/tokens/generate-cli",
    },
    validate: {
      cwd: process.cwd(),
      description: "Validate a local DTCG resolver and every context",
      module: "design/tokens/validate-cli",
    },
  });
  register("clean", "Remove build output, test artifacts or caches", "repository/clean/cli");
  register("lookup", "Search repository symbols and guides");
  register(
    "agents",
    "Inspect and manage active AGENTS.md files",
    "agents/dashboard/agents",
    process.cwd(),
  );
  register(
    "ai-report",
    "Report local AI usage, cost and context",
    "agents/dashboard/ai-report",
    process.cwd(),
  );
  const skillsModule = "agents/skills/cli";
  const skillsDescription = "Browse, manage, install and validate skills";
  groups.push({
    description: skillsDescription,
    name: "skills",
    subcommands: Object.fromEntries(
      Object.entries(skillCommandDescriptions).map(([name, description]) => [
        name,
        { description, module: skillsModule },
      ]),
    ),
  });
  const manageSkills = entry(skillsModule);
  const manageFromCaller = entry(skillsModule, process.cwd());
  const browseSkills = entry("agents/dashboard/skills", process.cwd());
  forward(
    program,
    "skills",
    skillsDescription,
    async (args, display) => {
      const first = args[0];
      if (first === "--help" || first === "-h") {
        const status = await browseSkills(args, display);
        const managementStatus = await manageSkills(args, display);
        return status || managementStatus;
      }
      if (
        first === "install" &&
        args.some((arg) => arg === "--source" || arg.startsWith("--source="))
      )
        return manageFromCaller(args, display);
      if (
        first &&
        ["list", "ls", "enable", "disable", "remove", "delete", "apply", "find"].includes(first)
      )
        return manageFromCaller(args, display);
      return first && !first.startsWith("-")
        ? manageSkills(args, display)
        : browseSkills(args, display);
    },
    output,
  );
  register("storybook", "Manage Storybook titles", "storybook/cli");
  register("testing", "Convert mocks to import paths", "testing/cli", process.cwd());

  program.commandsGroup("Git workflows");
  group(
    program,
    output,
    "pr",
    "Prepare, commit and push changes",
    {
      precommit: {
        description: "Run package.json scripts before a commit",
        module: "repository/pr/precommit",
      },
      prepush: {
        description: "Run package.json scripts before a push",
        module: "repository/pr/prepush",
      },
    },
    "repository/pr/cli",
  );

  program.commandsGroup("Host integrations");
  group(
    program,
    output,
    "figma",
    "Inspect Figma designs, preview changes and manage Code Connect",
    {
      ...Object.fromEntries(
        Object.entries({
          audit: "Review component duplicates and usage",
          clean: "Review unused and archived component families",
          compact: "Fit and repack Figma containers",
          doctor: "Check Figma tooling and optional file access",
          inspect: "Inspect layers, bindings and available resources",
          layout: "Preview masonry or grid layout",
          organize: "Preview name changes",
          snapshot: "Save a versioned Figma capture",
          squash: "Alias for compact",
          tokens: "Inventory Figma variables, styles and effects",
          tsx: "Generate React TSX using the shared UI catalog",
          validate: "Check an operation plan against a capture",
        }).map(([name, description]) => [
          name,
          {
            cwd: process.cwd(),
            description,
            module: `design/figma/${name === "squash" ? "compact" : name}-cli`,
          },
        ]),
      ),
      ...Object.fromEntries(
        Object.entries({
          check: "Validate Code Connect mappings",
          diff: "Compare published component releases",
          parse: "Parse Code Connect mappings",
          preview: "Preview Code Connect mappings",
          publish: "Publish Code Connect mappings",
        }).map(([name, description]) => [
          name,
          { args: [name], description, module: "design/figma/cli" },
        ]),
      ),
      "sync-ui-models": {
        description: "Sync files listed in repo-cli.json",
        module: "design/sync-ui-models/cli",
      },
    },
    "design/figma/cli",
  );
  register("ci", "Create Playwright summaries and visual reports", "ci/cli", process.cwd());
}

/** Each folder with a CLI entry becomes a subcommand named after the folder. */
function standaloneChecks(): Record<string, Subcommand> {
  const found: Record<string, Subcommand> = {};
  const dir = join(import.meta.dirname, "..", "checks");
  for (const folder of readdirSync(dir, { withFileTypes: true })) {
    const { name } = folder;
    if (!folder.isDirectory() || !/^[a-z0-9-]+$/.test(name) || groupedChecks.has(name)) continue;
    if (!existsSync(join(dir, name, `cli.${extension}`))) continue;
    found[name] = {
      description: checkDescriptions[name] ?? "",
      module: `checks/${name}/cli`,
    };
  }
  return found;
}
