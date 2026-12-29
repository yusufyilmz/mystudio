import { exportVariables } from "./core/tokens.ts";
import { readSource } from "./read-source.ts";
import {
  figmaCommand,
  type OutputOptions,
  outputFlags,
  pageItems,
  readArtifact,
  runFigma,
  snapshotContext,
  writeArtifact,
} from "./report.ts";
import { type SourceOptions, sourceFlags } from "./source-options.ts";

const command = outputFlags(
  sourceFlags(figmaCommand("tokens", "Inventory Figma variables, styles and effects")),
  {
    artifact: true,
    page: true,
  },
).option("--mappings <path>", "Reviewed Figma-to-DTCG mappings JSON for this file");

await runFigma<SourceOptions & OutputOptions & { mappings?: string }>(command, async (options) => {
  const mappings = options.mappings ? await readArtifact(options.mappings) : undefined;
  const snapshot = await readSource({ ...options, includeVariables: true });
  const context = snapshotContext(snapshot);
  const result = exportVariables(snapshot, mappings);
  const page = pageItems(result.items, options, ["tokens", context.scope, mappings]);
  const artifacts = await writeArtifact(options, result.artifact);
  return {
    ...context,
    ...page,
    artifacts,
    status:
      options.mappings && result.summary.parity !== "ready-for-comparison"
        ? "error"
        : snapshot.coverage.variables.status !== "complete" ||
            snapshot.coverage.styles.status !== "complete"
          ? "partial"
          : "ok",
    summary: result.summary,
    warnings: result.warnings,
  };
});
