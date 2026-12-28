#!/usr/bin/env node
import { Command } from "commander";

import { configureProgramHelp } from "../shared/cli/help.ts";
import { parseOutputArgs } from "../shared/cli/output-options.ts";
import type { OutputOptions } from "../shared/logger/presentation.ts";
import { registerHostCommands } from "./mystudio-commands.ts";
import { registerCommands } from "./register.ts";

export const program = new Command("devtools")
  .description("Project tools, code checks and Git workflows in one command.")
  .enablePositionalOptions();
const output: OutputOptions = {};
configureProgramHelp(program, output);
registerCommands(program, output);
registerHostCommands(program, output);
if (import.meta.main) {
  function cliArguments() {
    try {
      const parsed = parseOutputArgs(process.argv.slice(2));
      Object.assign(output, parsed.output);
      return parsed.args;
    } catch (error) {
      return program.error(error instanceof Error ? error.message : "Invalid output options.");
    }
  }
  await program.parseAsync(cliArguments(), { from: "user" });
}
