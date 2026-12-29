import { planArchive } from "./clean.ts";
import { planCompact } from "./compact.ts";
import { planLayout } from "./layout.ts";
import { planNames } from "./organize.ts";
import { type PlanV1, parsePlan } from "./plan.ts";
import type { SnapshotV1 } from "./snapshot.ts";

export function samePlanData(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((value, index) => samePlanData(value, b[index]));
  }
  if (
    !a ||
    !b ||
    typeof a !== "object" ||
    typeof b !== "object" ||
    Array.isArray(a) ||
    Array.isArray(b)
  )
    return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  return [...keys].every((key) => samePlanData(left[key], right[key]));
}

function regenerate(plan: PlanV1, scoped: SnapshotV1, evidence: unknown) {
  const options = plan.options;
  const mode = options.mode === "grid" ? "grid" : "masonry";
  const target = options.target === "siblings" ? "siblings" : "children";
  const order = options.order === "longest-first" ? "longest-first" : "original";
  const layout = {
    columns: typeof options.columns === "number" ? options.columns : undefined,
    compact: options.compact === true,
    depth: typeof options.depth === "number" ? options.depth : undefined,
    gapX: typeof options.gapX === "number" ? options.gapX : undefined,
    gapY: typeof options.gapY === "number" ? options.gapY : undefined,
    mode,
    order,
    relocate: options.relocate === true,
    rows: typeof options.rows === "number" ? options.rows : undefined,
    target,
  } as const;
  if (plan.kind === "layout") return planLayout(scoped, layout);
  if (plan.kind === "compact") return planCompact(scoped, layout);
  if (plan.kind === "archive") {
    if (!Array.isArray(options.candidateIds) || typeof options.archiveTo !== "string") {
      throw new Error("Missing archive selection or destination.");
    }
    return planArchive(scoped, options.candidateIds, options.archiveTo, evidence);
  }
  if (typeof options.find !== "string" || typeof options.replace !== "string") {
    throw new Error("Missing rename criteria.");
  }
  return planNames(scoped, { ...layout, find: options.find, replace: options.replace });
}

/** Rebuild the preview from inspected data. Only an editor adapter may authorize writes. */
export function validatePlan(
  input: unknown,
  current: SnapshotV1,
  { evidence, editor = false }: { evidence?: unknown; editor?: boolean } = {},
): { valid: boolean; warnings: string[]; plan?: PlanV1 } {
  const invalid = (message: string) => ({ valid: false, warnings: [message] });
  const plan = parsePlan(input);
  if (current.fileKey !== plan.fileKey)
    return invalid("The preview belongs to a different Figma file.");
  if (editor && (plan.historical || current.source !== "plugin")) {
    return invalid("Only a current editor capture can validate changes for apply.");
  }
  if ((!editor || plan.revision.startsWith("editor:")) && plan.revision !== current.revision) {
    return invalid("The Figma capture revision differs from the preview.");
  }
  const ids = new Set(current.nodes.map((node) => node.id));
  if (plan.roots.some((id) => !ids.has(id)))
    return invalid("A preview root is missing from this capture.");
  if (plan.conflicts.length) return invalid("Resolve preview conflicts before validating.");
  try {
    const next = parsePlan(regenerate(plan, { ...current, roots: plan.roots }, evidence));
    if (next.conflicts.length) return { valid: false, warnings: [...next.conflicts] };
    if (
      !samePlanData(plan.options, next.options) ||
      !samePlanData(plan.operations, next.operations) ||
      !samePlanData(plan.constraints, next.constraints) ||
      !samePlanData(plan.skipped, next.skipped)
    ) {
      const renamed = new Set(
        plan.operations.filter(({ kind }) => kind === "rename").map(({ id }) => id),
      );
      const blockers = next.skipped.filter(({ id }) => renamed.has(id));
      if (blockers.length) {
        return {
          valid: false,
          warnings: [...new Set(blockers.map(({ reason }) => reason))],
        };
      }
      return invalid(
        "A layer, heading, dependency, option or neighboring layer changed. Preview again.",
      );
    }
    return { plan: next, valid: true, warnings: [] };
  } catch (error) {
    return invalid(error instanceof Error ? error.message : "The preview could not be rebuilt.");
  }
}
