import { Option } from "commander";

import { type CleanupFilters, classifyComponents, planArchive } from "./core/clean.ts";
import { readSource } from "./read-source.ts";
import {
  figmaCommand,
  type OutputOptions,
  outputFlags,
  pageItems,
  readArtifact,
  runFigma,
  snapshotContext,
  UsageError,
  writeArtifact,
} from "./report.ts";
import { collectOption, type SourceOptions, sourceFlags } from "./source-options.ts";
import { bundledCodeEvidence } from "./tsx-catalog.ts";

type Options = SourceOptions &
  OutputOptions &
  CleanupFilters & {
    archiveTo?: string;
    candidate: string[];
    evidence?: string;
    scope?: "file" | "page";
  };

const command = outputFlags(
  sourceFlags(figmaCommand("clean", "Review unused and archived component families")),
  {
    artifact: true,
    page: true,
  },
)
  .addOption(new Option("--scope <scope>", "Coverage to require").choices(["file", "page"]))
  .option("--unused", "Review families with no references in a complete file scan")
  .option("--archived", "Review families with explicit archive metadata")
  .option("--in-use", "Review families with recorded dependencies")
  .option("--needs-review", "Review families blocked from archiving")
  .option("--search <text>", "Filter by family name, layer path or mapped symbol")
  .option("--evidence <path>", "Read reviewed file-specific code mapping evidence")
  .option(
    "--candidate <id>",
    "Choose one family to review for archiving (repeatable)",
    collectOption,
    [],
  )
  .option("--archive-to <id>", "Existing archive container marked in the source snapshot")
  .option("--dry-run", "Preview only (default)");

await runFigma<Options>(command, async (options) => {
  const ids = options.candidate;
  const archiveId = options.archiveTo;
  if (Boolean(ids.length) !== Boolean(archiveId)) {
    throw new UsageError("Provide both --candidate and --archive-to to preview an archive.");
  }
  if (options.search && options.search.length > 256)
    throw new UsageError("Use a search up to 256 characters.");
  const suppliedEvidence = options.evidence ? await readArtifact(options.evidence) : undefined;
  const snapshot = await readSource({
    ...options,
    requireRoots: !options.snapshot && options.scope !== "file",
  });
  const context = snapshotContext(snapshot);
  const evidence = [suppliedEvidence, await bundledCodeEvidence(snapshot.fileKey)];
  const filters = {
    archived: options.archived,
    inUse: options.inUse,
    needsReview: options.needsReview,
    search: options.search,
    unused: options.unused,
  };
  if (archiveId) {
    const plan = planArchive(snapshot, ids, archiveId, evidence);
    const page = pageItems([...plan.operations, ...plan.skipped], options, [
      "archive",
      context.scope,
      plan.options,
    ]);
    const artifacts = await writeArtifact(options, plan);
    return {
      ...context,
      ...page,
      artifacts,
      status: plan.conflicts.length ? "error" : "ok",
      summary: {
        ...plan.summary,
        candidates: ids.length,
        conflicts: plan.conflicts.length,
        operations: plan.operations.length,
      },
      warnings: plan.conflicts,
    };
  }
  const result = classifyComponents(snapshot, evidence, filters);
  const coverage = { ...context.coverage, usage: result.coverage };
  const page = pageItems(result.rows, options, ["clean", context.scope, filters, evidence]);
  const artifacts = await writeArtifact(options, {
    schemaVersion: 1,
    ...context,
    ...result,
    coverage,
  });
  return {
    ...context,
    ...page,
    artifacts,
    coverage,
    status: result.coverage.status === "complete" ? "ok" : "partial",
    summary: { ...result.summary, shownFamilies: result.rows.length },
    warnings: result.warnings,
  };
});
