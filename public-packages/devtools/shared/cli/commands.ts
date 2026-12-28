import { join } from "node:path";

import type { Command } from "commander";

import type { OutputOptions } from "../logger/presentation.ts";
import { runWithOutput } from "./output.ts";
import { run } from "./run.ts";

export const extension = import.meta.filename.endsWith(".ts") ? "ts" : "js";

export type Invoke = (args: string[], output: OutputOptions) => number | Promise<number>;

const registered = new Map<string, Invoke>();

// Let each command own its options, help, output and exit status.
export function forward(
  parent: Command,
  name: string,
  description: string,
  invoke: Invoke,
  output: OutputOptions = {},
) {
  registered.set(name, invoke);
  parent
    .command(name)
    .description(description)
    .argument("[args...]")
    .allowUnknownOption()
    .passThroughOptions()
    .helpOption(false)
    .action(async () => {
      // The parent retains a leading -- that Commander removes from leaf arguments.
      process.exitCode = await invoke(parent.args.slice(1), output);
    });
}

/** Open the help that a command prints itself. Without a name, list all commands. */
export function addHelpCommand(program: Command, output: OutputOptions) {
  program
    .helpCommand(false)
    .command("help")
    .description("Show the options of a command")
    .argument("[command...]")
    .action(async (words: string[] = []) => {
      if (!words.length) return program.outputHelp();
      const [name = "", ...rest] = words;
      const invoke = registered.get(name);
      if (!invoke) program.error(`error: unknown command '${name}'`);
      else process.exitCode = await invoke([...rest, "--help"], output);
    });
}

/** Only registered modules can become subprocesses, in source and installed builds. */
export function entry(module: string, cwd?: string): Invoke {
  const file = join(import.meta.dirname, "../..", `${module}.${extension}`);
  return (args, output) =>
    Object.keys(output).length
      ? runWithOutput(module, file, args, cwd, output)
      : run(process.execPath, [file, ...args], cwd);
}
