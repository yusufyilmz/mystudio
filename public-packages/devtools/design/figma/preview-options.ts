import type { Command } from "commander";

import type { PlanV1 } from "./core/plan.ts";
import type { SnapshotV1 } from "./core/snapshot.ts";
import {
  boundedInteger,
  type OutputOptions,
  pageItems,
  snapshotContext,
  UsageError,
  writeArtifact,
} from "./report.ts";
import type { SourceOptions } from "./source-options.ts";

export type PreviewFlags = SourceOptions &
  OutputOptions & {
    target?: string;
    mode?: string;
    columns?: string;
    rows?: string;
    gapX?: string;
    gapY?: string;
    order?: string;
    depth?: string;
    dryRun?: boolean;
    compact?: boolean;
    relocate?: boolean;
  };

export function layoutFlags(command: Command) {
  return command
    .option("--target <target>", "children or siblings", "children")
    .option("--mode <mode>", "masonry or grid", "masonry")
    .option("--columns <count>", "Maximum columns (1–32)")
    .option("--rows <count>", "Grid row limit (1–32)")
    .option("--gap-x <pixels>", "Horizontal gap (0–5000)")
    .option("--gap-y <pixels>", "Vertical gap (0–5000)")
    .option("--order <order>", "original or longest-first", "original")
    .option("--depth <count>", "Number of container levels to compact (1–8)")
    .option("--relocate", "Allow safe relocation around adjacent layers")
    .option("--dry-run", "Preview only (default)");
}

export function previewOptions(flags: PreviewFlags) {
  const target = flags.target ?? "children";
  const mode = flags.mode ?? "masonry";
  const order = flags.order ?? "original";
  if (target !== "children" && target !== "siblings")
    throw new UsageError("Use children or siblings for --target.");
  if (mode !== "masonry" && mode !== "grid")
    throw new UsageError("Use masonry or grid for --mode.");
  if (order !== "original" && order !== "longest-first")
    throw new UsageError("Use original or longest-first for --order.");
  if (flags.rows !== undefined && mode !== "grid")
    throw new UsageError("--rows requires --mode grid.");
  return {
    columns: boundedInteger(flags.columns, 5, 1, 32),
    compact: flags.compact ?? false,
    depth: boundedInteger(flags.depth, 1, 1, 8),
    gapX: boundedInteger(flags.gapX, 32, 0, 5000),
    gapY: boundedInteger(flags.gapY, 32, 0, 5000),
    mode,
    order,
    relocate: flags.relocate ?? false,
    rows: flags.rows === undefined ? undefined : boundedInteger(flags.rows, 1, 1, 32),
    target,
  } as const;
}

export async function previewReport(snapshot: SnapshotV1, plan: PlanV1, options: OutputOptions) {
  const page = pageItems([...plan.operations, ...plan.skipped], options, [
    plan.kind,
    plan.fileKey,
    plan.revision,
    plan.roots,
    plan.options,
  ]);
  const artifacts = await writeArtifact(options, plan);
  return {
    ...snapshotContext(snapshot),
    ...page,
    artifacts,
    nextCommand: options.output
      ? "devtools --ai figma validate --plan <path> --snapshot <capture>"
      : undefined,
    status: plan.conflicts.length ? ("error" as const) : ("ok" as const),
    summary: {
      ...plan.summary,
      operationCount: plan.operations.length,
      preview: true,
      skippedCount: plan.skipped.length,
    },
    warnings: plan.conflicts,
  };
}
