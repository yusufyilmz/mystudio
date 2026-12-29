import { planNames } from "./core/organize.ts";
import { parsePlan } from "./core/plan.ts";
import {
  layoutFlags,
  type PreviewFlags,
  previewOptions,
  previewReport,
} from "./preview-options.ts";
import { readSource } from "./read-source.ts";
import { figmaCommand, outputFlags, runFigma, UsageError } from "./report.ts";
import { sourceFlags } from "./source-options.ts";

const command = outputFlags(
  layoutFlags(
    sourceFlags(figmaCommand("organize", "Preview literal name changes without editing Figma")),
  ),
  { artifact: true, page: true },
)
  .option("--find <text>", "Text to replace in selected names")
  .option("--replace <text>", "Replacement text", "")
  .option("--compact", "Fit containers as part of the preview");

await runFigma<PreviewFlags & { find?: string; replace: string }>(command, async (flags) => {
  if (!flags.find || flags.find.length > 240 || flags.replace.length > 240) {
    throw new UsageError(
      "Supply nonempty --find text and keep --find and --replace within 240 characters.",
    );
  }
  const options = previewOptions(flags);
  const snapshot = await readSource({
    ...flags,
    context: "siblings",
    geometry: true,
    requireRoots: true,
  });
  return previewReport(
    snapshot,
    parsePlan(planNames(snapshot, { ...options, find: flags.find, replace: flags.replace })),
    flags,
  );
});
