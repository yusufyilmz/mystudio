import type { PlanV1 } from "../core/plan.ts";

const pageSize = 24;

export function reviewPage(
  plan: PlanV1,
  labels: ReadonlyMap<string, string>,
  requestedPage: unknown,
) {
  const count = plan.operations.length;
  const skippedCount = plan.skipped.length;
  const total = count + skippedCount;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page =
    typeof requestedPage === "number" && Number.isSafeInteger(requestedPage)
      ? Math.min(pageCount - 1, Math.max(0, requestedPage))
      : 0;
  const offset = page * pageSize;
  const end = Math.min(total, offset + pageSize);
  const withLayer = <T extends { id: string }>(item: T) => ({
    ...item,
    layer: labels.get(item.id) ?? item.id,
  });
  return {
    count,
    details: plan.operations.slice(offset, end).map((edit) =>
      edit.kind === "archive"
        ? {
            ...withLayer(edit),
            destination: labels.get(edit.after.parentId),
            source: labels.get(edit.before.parentId),
          }
        : withLayer(edit),
    ),
    end,
    page,
    pageCount,
    skipped: plan.skipped
      .slice(Math.max(0, offset - count), Math.max(0, end - count))
      .map(withLayer),
    skippedCount,
    start: total ? offset + 1 : 0,
  };
}
