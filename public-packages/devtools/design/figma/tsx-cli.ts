import { figmaCommand, outputFlags, runFigma } from "./report.ts";
import { sourceFlags } from "./source-options.ts";
import { runTsx } from "./tsx-command.ts";

const command = outputFlags(
  sourceFlags(figmaCommand("tsx", "Generate React TSX from a Figma selection")),
  {
    artifact: true,
    page: true,
  },
)
  .option("--name <PascalCase>", "Name of the generated component", "FigmaSelection")
  .option("--explain", "Show component, prop, variant and token decisions");

await runFigma(command, (options: Parameters<typeof runTsx>[0]) => runTsx(options));
