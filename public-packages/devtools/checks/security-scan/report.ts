import type { SecurityReport } from "./scan.ts";

export function printSecurityReport(report: SecurityReport): void {
  for (const { name, status, inputs } of report.tools) console.log(name, status, inputs, "inputs");
  const counts = new Map<string, number>();
  const info = new Map<string, number>();
  const totals = { error: 0, info: 0, warning: 0 };
  for (const { file, line, severity, rule, message } of report.findings) {
    totals[severity]++;
    if (severity === "info") {
      info.set(rule, (info.get(rule) ?? 0) + 1);
      continue;
    }
    const count = (counts.get(rule) ?? 0) + 1;
    counts.set(rule, count);
    if (count > 10) continue;
    const location = JSON.stringify(file).slice(1, -1) + (line ? `:${line}` : "");
    console.log(severity, location, `[${rule}]`, message);
  }
  for (const [rule, count] of counts) {
    if (count > 10) console.log(`[${rule}] ${count - 10} more. Use --json to see all findings.`);
  }
  for (const [rule, count] of info)
    console.log(`info [${rule}] ${count} notices. Use --json for locations.`);
  for (const problem of report.problems)
    console.error("Incomplete:", JSON.stringify(problem).slice(1, -1));
  if (report.audit) {
    console.log(
      "Repository dependency audit:",
      report.audit.high,
      "high,",
      report.audit.critical,
      "critical.",
    );
  }
  const status = ["Passed", "Failed", "Incomplete"][report.exitCode];
  console.log(
    `${status}:`,
    report.checked,
    "files checked,",
    report.skipped,
    "skipped,",
    `errors: ${totals.error}, warnings: ${totals.warning}, informational: ${totals.info}.`,
  );
}
