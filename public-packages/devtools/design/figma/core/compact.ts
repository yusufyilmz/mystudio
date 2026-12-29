import { type LayoutOptions, previewLayout } from "./layout.ts";
import type { PlanV1 } from "./plan.ts";
import type { SnapshotV1 } from "./snapshot.ts";

export function planCompact(snapshot: SnapshotV1, options: LayoutOptions = {}): PlanV1 {
  return previewLayout(snapshot, options, "compact");
}
