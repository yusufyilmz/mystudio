import { inspect } from "./core/inspect.ts";
import { type ReadSourceOptions, readSource } from "./read-source.ts";
import {
  figmaCommand,
  type OutputOptions,
  outputFlags,
  runFigma,
  snapshotContext,
  writeArtifact,
} from "./report.ts";
import { sourceFlags } from "./source-options.ts";

const command = outputFlags(
  sourceFlags(figmaCommand("snapshot", "Capture Figma nodes for private offline replay"))
    .addOption(
      new Option("--scope <scope>", "Require file-wide or page-only coverage").choices([
        "file",
        "page",
      ]),
    )
    .option("--geometry", "Request parent-local transforms and bounds for layout")
    .option("--include-variables", "Request the current file's local variable inventory"),
  { artifact: true },
);

await runFigma<ReadSourceOptions & OutputOptions>(command, async (options) => {
  const snapshot = await readSource(
    {
      ...options,
      context: options.geometry ? "siblings" : undefined,
      requireRoots: !options.snapshot && options.scope !== "file",
    },
    {
      progress: (message) => {
        if (process.stderr.isTTY) process.stderr.write(`${message}\n`);
      },
    },
  );
  const context = snapshotContext(snapshot);
  const { summary, warnings } = inspect(snapshot);
  return {
    ...context,
    artifacts: await writeArtifact(options, snapshot),
    nextCommand: options.output
      ? "devtools --ai figma inspect --snapshot <capture-path>"
      : undefined,
    status:
      snapshot.coverage.nodes.status === "complete" &&
      (!options.includeVariables || snapshot.coverage.variables.status === "complete")
        ? "ok"
        : "partial",
    summary,
    warnings,
  };
});

import { Option } from "commander";
