import { Option } from "commander";

import { type AuditFilters, audit } from "./core/audit.ts";
import { readSource } from "./read-source.ts";
import {
  figmaCommand,
  type OutputOptions,
  outputFlags,
  pageItems,
  runFigma,
  snapshotContext,
  writeArtifact,
} from "./report.ts";
import { type SourceOptions, sourceFlags } from "./source-options.ts";

type Options = SourceOptions &
  OutputOptions &
  AuditFilters & {
    failOn?: "duplicates" | "unused" | "findings";
    scope?: "file" | "page";
  };

const command = outputFlags(
  sourceFlags(figmaCommand("audit", "Review duplicate families and component usage")),
  {
    artifact: true,
    page: true,
  },
)
  .addOption(new Option("--scope <scope>", "Coverage to require").choices(["file", "page"]))
  .option("--duplicates", "Show families with possible duplicate matches")
  .option("--unused", "Show families with no references in a complete file scan")
  .addOption(
    new Option("--fail-on <policy>", "Exit 1 for matching findings").choices([
      "duplicates",
      "unused",
      "findings",
    ]),
  );

await runFigma<Options>(command, async (options) => {
  const snapshot = await readSource({
    ...options,
    requireRoots: !options.snapshot && options.scope !== "file",
  });
  const filters = { duplicates: Boolean(options.duplicates), unused: Boolean(options.unused) };
  const result = audit(snapshot, filters);
  const context = snapshotContext(snapshot);
  const coverage = { ...context.coverage, usage: result.coverage };
  const matches = new Map<
    string,
    {
      id: string;
      rule: string;
      candidateCount: number;
      examples: readonly string[];
    }[]
  >();
  for (const { id, rule, nodeIds } of result.findings) {
    const examples = nodeIds.slice(0, 9);
    for (const nodeId of nodeIds) {
      const current = matches.get(nodeId) ?? [];
      current.push({
        candidateCount: nodeIds.length - 1,
        examples: examples.filter((example) => example !== nodeId).slice(0, 8),
        id,
        rule,
      });
      matches.set(nodeId, current);
    }
  }
  const visible =
    filters.duplicates || filters.unused
      ? result.families.filter(({ id }) => matches.has(id))
      : result.families;
  const rows = visible.map((family) => ({ ...family, findings: matches.get(family.id) ?? [] }));
  const page = pageItems(rows, options, ["audit", context.scope, filters]);
  const artifacts = await writeArtifact(options, {
    schemaVersion: 1,
    ...context,
    coverage,
    ...result.summary,
    findings: result.findings,
    rows,
    warnings: result.warnings,
  });
  const criteria = options.failOn;
  const fail =
    (criteria === "duplicates" && result.summary.duplicateGroups > 0) ||
    (criteria === "unused" && result.summary.unusedFamilies > 0) ||
    (criteria === "findings" && result.findings.length > 0);
  return {
    ...context,
    ...page,
    artifacts,
    coverage,
    status: fail ? "error" : result.coverage.status === "complete" ? "ok" : "partial",
    summary: { ...result.summary, shownFamilies: rows.length },
    warnings: result.warnings,
  };
});
