import { planLayout } from "./core/layout.ts";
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
  layoutFlags(sourceFlags(figmaCommand("layout", "Preview a layout without editing Figma"))),
  { artifact: true, page: true },
).option("--compact", "Fit containers as part of the preview");

await runFigma<PreviewFlags>(command, async (flags) => {
  const options = previewOptions(flags);
  const snapshot = await readSource({
    ...flags,
    context: "siblings",
    geometry: true,
    maxDepth: options.depth,
    requireRoots: true,
  });
  const plan = planLayout(snapshot, options);
  return previewReport(snapshot, parsePlan(plan), flags);
});
