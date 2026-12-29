import { Command } from "commander";

import { writeCommandReport } from "../shared/logger/command-report.ts";
import { repoRoot } from "../shared/repository/repository.ts";
import { settings } from "../shared/settings.ts";
import { auditDependencies } from "./security/audit.ts";
import { type Selection, scanFiles } from "./security/files.ts";
import { validatePolicy } from "./security/policy.ts";
import { runTools, type ToolOptions } from "./security/tools.ts";

type Options = Selection & ToolOptions & { audit?: boolean; json?: boolean; strict?: boolean };

function scan(options: Options) {
  const policy = settings.security === undefined ? {} : settings.security;
  const valid = validatePolicy(policy);
  let scanned: ReturnType<typeof scanFiles>;
  try {
    if (!valid) throw new Error("Invalid policy");
    scanned = scanFiles(repoRoot, options, policy);
  } catch {
    return {
      audit: null,
      checked: 0,
      exitCode: 2,
      findings: [],
      problems: [
        valid
          ? "Cannot select files. Check the Git checkout, scope paths and base history."
          : "Invalid security policy in repo-cli.json.",
      ],
      skipped: 0,
      tools: [],
    };
  }
  const { inputs, ...local } = scanned;
  const tools = runTools(
    { files: inputs, findings: local.findings, root: repoRoot },
    options,
    policy,
    local.problems,
  );
  const audit = options.audit ? auditDependencies(repoRoot) : null;
  if (options.audit && !audit)
    local.problems.push(
      "Dependency audit incomplete. Check the lockfile, package manager and registry.",
    );
  const failed =
    local.findings.some(
      (item) => item.severity === "error" || (options.strict && item.severity === "warning"),
    ) ||
    (audit && audit.high + audit.critical > 0);
  return { ...local, audit, exitCode: local.problems.length ? 2 : failed ? 1 : 0, tools };
}

function print(report: ReturnType<typeof scan>) {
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

new Command("devtools check security-scan")
  .description(
    "Check Git worktree files locally for secrets, unsafe npm settings, publishing risks and broad workflow permissions",
  )
  .option("--scope <paths...>", "Limit local checks to repository-relative files or directories")
  .option("--affected", "Check current files changed since HEAD, including untracked files")
  .option("--base <ref>", "Check changes since the merge base with this ref (implies --affected)")
  .option("--extended", "Run all four local tools (Gitleaks, Biome, zizmor and npm pack)")
  .option("--gitleaks", "Run Gitleaks on selected text files")
  .option("--biome", "Run Biome security rules on selected JS/TS files")
  .option("--zizmor", "Check selected GitHub workflows and actions offline")
  .option("--pack", "Inspect npm pack contents for owning packages without lifecycle scripts")
  .option("--osv", "Send selected lockfile dependency metadata to OSV-Scanner's online service")
  .option("--osv-offline", "Run OSV-Scanner with its cached local databases only (overrides --osv)")
  .option(
    "--audit",
    "Also send repository dependency metadata to the configured registry for audit",
  )
  .option("--strict", "Fail on warnings too")
  .option("--json", "Write one JSON report without source excerpts")
  .action((options: Options) => {
    const report = scan(options);
    const notes = report.audit
      ? [
          `Repository dependency audit: ${report.audit.high} high, ${report.audit.critical} critical.`,
        ]
      : [];
    for (const tool of report.tools)
      notes.push(`${tool.name}: ${tool.status} (${tool.inputs} inputs)`);
    if (
      !writeCommandReport(report, {
        findings: report.findings,
        legacyJson: options.json,
        notes,
        problems: report.problems,
      })
    )
      print(report);
    process.exitCode = report.exitCode;
  })
  .parse();
