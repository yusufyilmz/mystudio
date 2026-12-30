import { existsSync, readFileSync } from "node:fs";

import { output, prSummary } from "../../checks/health/report.ts";
import type { Check } from "../../checks/health/result.ts";

console.log("## Weekly analysis and quality\n");
for (const step of ["HEALTH", "UI_CATALOG", "SECURITY_PROD", "COVERAGE", "OUTDATED"]) {
  const outcome = process.env[step] || "missing";
  console.log(`- ${step} — ${outcome}`);
  if (step !== "OUTDATED" && outcome !== "success") process.exitCode = 1;
}

// Keep required checks strict even though the health collector treats findings as advisory.
const report = `${output}/latest.json`;
const checks: Check[] = existsSync(report) ? JSON.parse(readFileSync(report, "utf8")).checks : [];
console.log(`\n${prSummary(checks)}`);
for (const name of [
  "unused:deps",
  "unused:code",
  "duplicates",
  "depcheck",
  "workspaces:depcheck",
]) {
  const result = checks.find((check) => check.name === `check:${name}`);
  if (result?.status === "pass") continue;
  console.error(`check:${name} — ${result?.status ?? "missing result"}`);
  process.exitCode = 1;
}
