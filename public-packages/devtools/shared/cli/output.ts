import { spawn } from "node:child_process";
import { once } from "node:events";
import { constants } from "node:os";
import type { Readable } from "node:stream";
import { stripVTControlCharacters } from "node:util";

import { childOutputKey } from "../logger/child-output.ts";
import { colorizeJson } from "../logger/json-color.ts";
import { supportsColor } from "../logger/log.ts";
import type { OutputOptions } from "../logger/presentation.ts";
import { repoRoot } from "../repository/repository.ts";
import { type CliOutputOptions, hasFlag } from "./output-options.ts";
import { run } from "./run.ts";

type Capability = {
  legacyJson?: (args: readonly string[]) => boolean;
  native: (args: readonly string[]) => boolean;
};

const skillList = ([name]: readonly string[]) => name === "list" || name === "ls";
const figmaDiff = ([name]: readonly string[]) => name === "diff";
const skillCheckNative = (args: readonly string[]) =>
  !hasFlag(args, "--fix") || hasFlag(args, "--json");
const capabilities: Record<string, Capability> = {
  "agents/dashboard/agents": { native: () => true },
  "agents/dashboard/ai-report": { native: () => true },
  "agents/dashboard/skills": { native: () => true },
  "agents/skills/cli": {
    legacyJson: (args) => args[0] === "validate" || skillList(args),
    native: (args) => (args[0] === "validate" ? skillCheckNative(args) : skillList(args)),
  },
  "checks/conventions/cli": { legacyJson: () => true, native: () => true },
  "checks/security-scan/cli": { legacyJson: () => true, native: () => true },
  "checks/skills/cli": {
    legacyJson: () => true,
    native: skillCheckNative,
  },
  "ci/cli": { native: ([name]) => name === "changes" },
  "design/figma/cli": { legacyJson: figmaDiff, native: figmaDiff },
  "design/tokens/audit-cli": { native: () => true },
  "design/tokens/diff-cli": { native: () => true },
  "design/tokens/export-cli": { native: () => true },
  "design/tokens/generate-cli": { native: () => true },
  "design/tokens/validate-cli": { native: () => true },
  "lookup/cli": { native: () => true },
};

function childEnvironment(output: OutputOptions) {
  const env: NodeJS.ProcessEnv = { ...process.env, [childOutputKey]: JSON.stringify(output) };
  if (output.format === "ai" || output.colorEnabled === false || env.NO_COLOR !== undefined) {
    env.NO_COLOR = "1";
    env.FORCE_COLOR = undefined;
  } else if (output.colorEnabled === true) {
    env.FORCE_COLOR = "1";
  }
  return env;
}

export function runWithOutput(
  module: string,
  file: string,
  args: string[],
  cwd: string | undefined,
  options: CliOutputOptions,
) {
  const { jsonAlias, ...output } = options;
  const capability = capabilities[module];
  let childArgs = args;
  if (jsonAlias) {
    if (capability?.legacyJson?.(args)) {
      // Preserve the local flag's validation and default formatting on existing commands.
      const boundary = args.indexOf("--");
      const end = boundary === -1 ? args.length : boundary;
      childArgs = [...args.slice(0, end), "--json", ...args.slice(end)];
    } else output.format = "json";
  }
  const native =
    capability?.native(childArgs) ||
    (module.startsWith("design/figma/") && module.endsWith("-cli"));
  const env = childEnvironment(output);
  const loader = new URL(
    file.endsWith(".ts") ? "../logger/child-output.ts" : "../logger/child-output.js",
    import.meta.url,
  );
  const argv = ["--import", loader.href, file, ...childArgs];
  if (
    native ||
    hasFlag(childArgs, "--help", "-h", "--version") ||
    (output.format !== "json" && output.format !== "ai")
  )
    return run(process.execPath, argv, cwd, env);

  return streamOutput(argv, cwd ?? repoRoot, env, output);
}

// Keep only the current UTF-8 chunk and any unfinished line while stdout drains.
async function* outputLines(stdout: Readable) {
  stdout.setEncoding("utf8");
  let pending = "";
  let afterCarriageReturn = false;
  const endings = /[\r\n]/g;
  for await (const chunk of stdout as AsyncIterable<string>) {
    let start: number = afterCarriageReturn && chunk.startsWith("\n") ? 1 : 0;
    afterCarriageReturn = false;
    endings.lastIndex = start;
    for (let match = endings.exec(chunk); match; match = endings.exec(chunk)) {
      yield pending + chunk.slice(start, match.index);
      pending = "";
      start = endings.lastIndex;
      if (match[0] !== "\r") continue;
      if (chunk[start] === "\n") endings.lastIndex = ++start;
      afterCarriageReturn = start === chunk.length && chunk[start - 1] === "\r";
    }
    pending += chunk.slice(start);
  }
  if (pending) yield pending;
}

async function streamOutput(
  argv: string[],
  cwd: string,
  env: NodeJS.ProcessEnv,
  output: OutputOptions,
) {
  const child = spawn(process.execPath, argv, { cwd, env, stdio: ["inherit", "pipe", "inherit"] });
  const status = new Promise<number>((resolve) => {
    child.on("error", () => process.stderr.write("Unable to start the Devtools command.\n"));
    child.once("close", (code, signal) =>
      resolve(code ?? (signal ? 128 + constants.signals[signal] : 1)),
    );
  });
  const interrupt = () => child.kill("SIGINT");
  const terminate = () => child.kill("SIGTERM");
  process.on("SIGINT", interrupt);
  process.on("SIGTERM", terminate);

  try {
    return await writeOutput(child.stdout, status, output);
  } finally {
    process.off("SIGINT", interrupt);
    process.off("SIGTERM", terminate);
  }
}

async function writeOutput(input: Readable, status: Promise<number>, output: OutputOptions) {
  const stream = process.stdout;
  const write = async (text: string) => {
    if (!stream.write(text)) await once(stream, "drain");
  };
  const ai = output.format === "ai";
  const pretty = output.pretty ?? Boolean(stream.isTTY);
  const color = supportsColor(stream, output.colorEnabled, output.format);
  const render = (text: string) => (color ? colorizeJson(text) : text);
  let first = true;
  if (!ai) await write(render(pretty ? '{\n  "output": [' : '{"output":['));
  for await (const line of outputLines(input)) {
    const plain = stripVTControlCharacters(line);
    if (ai) {
      await write(`${plain}\n`);
    } else {
      const separator = first ? "" : ",";
      await write(separator + (pretty ? "\n    " : "") + render(JSON.stringify(plain)));
      first = false;
    }
  }
  const exitCode = await status;
  if (!ai) {
    const end = pretty
      ? `${first ? "" : "\n  "}],\n  "exitCode": ${exitCode}\n}\n`
      : `],"exitCode":${exitCode}}\n`;
    await write(render(end));
  }
  return exitCode;
}
