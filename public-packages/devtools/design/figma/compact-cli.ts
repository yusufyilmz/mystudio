import { planCompact } from "./core/compact.ts";
import { parsePlan } from "./core/plan.ts";
import {
  layoutFlags,
  type PreviewFlags,
  previewOptions,
  previewReport,
} from "./preview-options.ts";
import { readSource } from "./read-source.ts";
import { figmaCommand, outputFlags, runFigma } from "./report.ts";
import { sourceFlags } from "./source-options.ts";

const command = outputFlags(
  layoutFlags(sourceFlags(figmaCommand("compact", "Fit and repack containers (alias squash)"))),
  { artifact: true, page: true },
);

await runFigma<PreviewFlags>(command, async (flags) => {
  const options = previewOptions(flags);
  const snapshot = await readSource({
    ...flags,
    context: "siblings",
    geometry: true,
    maxDepth: options.depth,
    requireRoots: true,
  });
  return previewReport(snapshot, parsePlan(planCompact(snapshot, options)), flags);
});
