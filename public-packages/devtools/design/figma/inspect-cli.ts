import { inspect } from "./core/inspect.ts";
import { type ReadSourceOptions, readSource } from "./read-source.ts";
import {
  figmaCommand,
  type OutputOptions,
  outputFlags,
  pageItems,
  runFigma,
  snapshotContext,
  writeArtifact,
} from "./report.ts";
import { sourceFlags } from "./source-options.ts";

const command = outputFlags(
  sourceFlags(figmaCommand("inspect", "Summarize a versioned Figma capture and its coverage"))
    .addOption(
      new Option("--scope <scope>", "Require file-wide or page-only coverage").choices([
        "file",
        "page",
      ]),
    )
    .option("--include-variables", "Request the current file's local variable inventory"),
  { artifact: true, page: true },
);

await runFigma<ReadSourceOptions & OutputOptions>(command, async (options) => {
  const snapshot = await readSource({
    ...options,
    requireRoots: !options.snapshot && options.scope !== "file",
  });
  const inspection = inspect(snapshot);
  const context = snapshotContext(snapshot);
  const page = pageItems(inspection.items, options, [
    "inspect",
    context.scope,
    snapshot.coverage.nodes,
    inspection.items.map(({ id }) => id),
  ]);
  return {
    ...context,
    status: snapshot.coverage.nodes.status === "complete" ? "ok" : "partial",
    summary: inspection.summary,
    warnings: inspection.warnings,
    ...page,
    artifacts: await writeArtifact(options, {
      command: "inspect",
      schemaVersion: 1,
      ...context,
      ...inspection,
    }),
  };
});

import { Option } from "commander";
