import { childOutput } from "./child-output.ts";
import { writeJson } from "./log.ts";
import { type AiFinding, formatAiFindings } from "./presentation.ts";

type ReportOptions = {
  legacyJson?: boolean;
  legacyPretty?: boolean;
  findings?: readonly AiFinding[];
  problems?: readonly string[];
  notes?: readonly string[];
};

export function writeCommandReport(
  report: unknown,
  { legacyJson, legacyPretty = true, findings, problems, notes }: ReportOptions = {},
): boolean {
  const { format, pretty, colorEnabled } = childOutput;
  if (format === "ai") {
    if (findings) process.stdout.write(`${formatAiFindings(findings, problems, notes)}\n`);
    else writeJson(report, { pretty: false });
    return true;
  }
  if (format !== "json" && !legacyJson) return false;
  writeJson(report, {
    display: format === "json" || colorEnabled !== undefined ? childOutput : undefined,
    pretty: pretty ?? (format === "json" ? Boolean(process.stdout.isTTY) : legacyPretty),
  });
  return true;
}
