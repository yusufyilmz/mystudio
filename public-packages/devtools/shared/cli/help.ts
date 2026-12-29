import { readFileSync } from "node:fs";
import { join } from "node:path";
import { styleText } from "node:util";

import type { Command } from "commander";

import { supportsColor } from "../logger/log.ts";
import type { OutputOptions } from "../logger/presentation.ts";
import { extension } from "./commands.ts";

/** Shown in the command list. Each check keeps its full description in its own help. */
export const checkDescriptions: Record<string, string> = {
  accessibility: "Check source files with Biome accessibility rules",
  agents: "Check that AGENTS.md is up to date",
  boundaries: "Check workspace imports and package boundaries",
  build: "Build all workspaces",
  catalogs: "Check that package catalogs are up to date",
  circular: "Find circular imports",
  complexity: "Find functions that are too complex",
  conventions: "Check source naming, imports and test support conventions",
  coverage: "Run unit tests with coverage",
  depcheck: "Find missing and unused dependencies",
  design: "Check DESIGN.md tokens, contrast, sections, anchors and budgets",
  docs: "Check agent guides and Markdown style",
  duplicates: "Find duplicated code",
  env: "Compare environment settings with their examples",
  exports: "Check package exports and public paths",
  i18n: "Run translation checks",
  imports: "Check import rules and missing CSS files",
  licenses: "Find dependencies with uncommon licenses",
  links: "Find broken Markdown links",
  lint: "Run the linter",
  outdated: "List outdated production dependencies",
  secrets: "Scan staged changes for secrets",
  security: "Find dependencies with known vulnerabilities",
  "security-scan": "Check secrets, npm settings, package publishing and workflow permissions",
  size: "Check source file and client bundle sizes",
  skills: "Check skill metadata, resources and links",
  todos: "List TODO and FIXME comments",
  types: "Typecheck the root and all workspaces",
  "ui-effects": "Compare UI effects with the saved Figma data",
  unit: "Run the workspace test suites",
  unused: "Find unused code, files, dependencies, docs and CSS",
};

const examples = [
  ["devtools --help", "Discover available checks"],
  ["devtools lookup Button --ai", "Find a component, symbol or guide"],
  ["devtools generate catalog --ui", "Create or refresh the UI component catalog"],
  ["devtools check unused --css", "Run one check with an option"],
  ["devtools help check-size", "See the options of a command"],
] as const;

type Style = Parameters<typeof styleText>[0];

// Commander removes the colors when the output does not support them.
const paint = (style: Style, text: string) => styleText(style, text, { validateStream: false });

export function packageVersion() {
  const manifest = join(
    import.meta.dirname,
    extension === "ts" ? "../../package.json" : "../../../package.json",
  );
  return (JSON.parse(readFileSync(manifest, "utf8")) as { version: string }).version;
}

/** Group headings, one line per command and a few examples to start from. */
export function configureProgramHelp(program: Command, output: OutputOptions = {}) {
  const width = Math.max(...examples.map(([command]) => command.length));
  const lines = examples.map(
    ([command, description]) =>
      `  ${paint("green", command.padEnd(width))}  ${paint("dim", description)}`,
  );
  program
    .usage("<command> [options]")
    .version(packageVersion(), "-v, --version", "Show the installed version")
    .helpOption("-h, --help", "Show this help")
    .option("--json", "Write JSON for scripts")
    .option("--ai", "Write compact output for agents")
    .option("--format <text|json|ai>", "Long form for choosing the output format")
    .option("--pretty", "Indent JSON or use the readable text layout")
    .option("--no-pretty", "Use compact JSON or compact text where supported")
    .option("--color", "Force output colors")
    .option("--no-color", "Disable output colors")
    .configureOutput({
      getErrHasColors: () =>
        output.format !== "ai" && supportsColor(process.stderr, output.colorEnabled),
      getOutHasColors: () =>
        output.format !== "ai" && supportsColor(process.stdout, output.colorEnabled),
    })
    .configureHelp({
      styleOptionText: (text) => paint("yellow", text),
      styleSubcommandText: (text) => paint("green", text),
      styleTitle: (text) => paint(["bold", "cyan"], text),
      subcommandTerm: (command) => command.name(),
    })
    .addHelpText("after", `\n${paint(["bold", "cyan"], "Examples")}\n${lines.join("\n")}`);
}
