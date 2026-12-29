import type { OutputOptions } from "../logger/presentation.ts";

export interface CliOutputOptions extends OutputOptions {
  jsonAlias?: true;
}

function readFormat(flag: string, value: string | undefined, args: readonly string[]) {
  if (value === "text" || value === "json" || value === "ai") return value;
  if (flag === "--format" && args[0] === "check" && args[1] === "lint") return;
  throw new Error("Specify --format text, --format json or --format ai.");
}

export function parseOutputArgs(argv: readonly string[]): {
  args: string[];
  output: CliOutputOptions;
} {
  const args: string[] = [];
  const output: CliOutputOptions = {};
  function set<K extends keyof OutputOptions>(key: K, value: OutputOptions[K], flag: string) {
    if (output[key] !== undefined && output[key] !== value) {
      throw new Error(`Conflicting output options for ${flag}.`);
    }
    output[key] = value;
  }

  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index]!;
    if (arg === "--") {
      args.push(...argv.slice(index));
      break;
    }
    switch (arg) {
      case "--json":
        output.jsonAlias = true;
        continue;
      case "--ai":
        set("format", "ai", arg);
        continue;
      case "--pretty":
      case "--no-pretty":
        set("pretty", arg === "--pretty", "--pretty");
        continue;
      case "--color":
      case "--no-color":
        set("colorEnabled", arg === "--color", "--color");
        continue;
    }
    const bare = arg === "--format";
    if (bare || arg.startsWith("--format=")) {
      const mode = readFormat(arg, bare ? argv[index + 1] : arg.slice("--format=".length), args);
      if (mode) {
        set("format", mode, "--format");
        index += Number(bare);
        continue;
      }
    }
    args.push(arg);
  }
  if (output.jsonAlias && output.format && output.format !== "json") {
    throw new Error("Conflicting output options for --json.");
  }
  return { args, output };
}

export function hasFlag(args: readonly string[], ...flags: string[]) {
  for (const arg of args) {
    if (arg === "--") return false;
    if (flags.includes(arg)) return true;
  }
  return false;
}
