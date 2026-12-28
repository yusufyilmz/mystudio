import type { OutputOptions } from "../logger/presentation.ts";

export function parseOutputArgs(argv: readonly string[]): {
  args: string[];
  output: OutputOptions;
} {
  const args: string[] = [];
  const output: OutputOptions = {};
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
    if (arg === "--pretty" || arg === "--no-pretty") {
      set("pretty", arg === "--pretty", "--pretty");
    } else if (arg === "--color" || arg === "--no-color") {
      set("colorEnabled", arg === "--color", "--color");
    } else if (arg === "--format" || arg.startsWith("--format=")) {
      const bare = arg === "--format";
      const value = bare ? argv[index + 1] : arg.slice("--format=".length);
      if (value === "text" || value === "json" || value === "ai") {
        set("format", value, "--format");
        if (bare) index++;
      } else if (bare && args[0] === "check" && args[1] === "lint") {
        args.push(arg);
      } else {
        throw new Error("Specify --format text, --format json or --format ai.");
      }
    } else {
      args.push(arg);
    }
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
