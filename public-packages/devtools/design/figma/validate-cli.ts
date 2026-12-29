import { parsePlan } from "./core/plan.ts";
import { validatePlan } from "./core/validate.ts";
import { readSource } from "./read-source.ts";
import { figmaCommand, readArtifact, runFigma, snapshotContext, UsageError } from "./report.ts";
import { type SourceOptions, sourceFlags } from "./source-options.ts";
import { bundledCodeEvidence } from "./tsx-catalog.ts";

const command = sourceFlags(figmaCommand("validate", "Check a preview against captured Figma data"))
  .option("--plan <path>", "Read a preview plan")
  .option("--evidence <path>", "Read the independently reviewed archive mapping inventory");

await runFigma<SourceOptions & { plan?: string; evidence?: string }>(command, async (flags) => {
  if (!flags.plan) throw new UsageError("Supply --plan.");
  const plan = parsePlan(await readArtifact(flags.plan));
  const suppliedEvidence = flags.evidence ? await readArtifact(flags.evidence) : undefined;
  const snapshot = await readSource({
    ...flags,
    context: plan.kind === "archive" ? undefined : "siblings",
    geometry: true,
    maxDepth:
      plan.kind === "organize" || plan.kind === "archive" || typeof plan.options.depth !== "number"
        ? undefined
        : plan.options.depth,
    node: flags.node?.length
      ? flags.node
      : !flags.snapshot && plan.kind !== "archive"
        ? [...plan.roots]
        : undefined,
    scope: plan.kind === "archive" ? "file" : undefined,
  });
  const evidence =
    plan.kind === "archive"
      ? [suppliedEvidence, await bundledCodeEvidence(snapshot.fileKey)]
      : undefined;
  const result = validatePlan(plan, snapshot, { evidence });
  return {
    ...snapshotContext(snapshot),
    status: result.valid ? "ok" : "error",
    summary: { mayApply: false, operationCount: plan.operations.length, valid: result.valid },
    warnings: result.warnings,
  };
});
