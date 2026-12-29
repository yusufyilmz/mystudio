import { Command } from "commander";

import { writeCommandReport } from "../shared/logger/command-report.ts";
import { repoRoot } from "../shared/repository/repository.ts";
import { settings } from "../shared/settings.ts";
import { printSecurityReport } from "./security/report.ts";
import { type ScanOptions, scanSecurity } from "./security/scan.ts";

type Options = ScanOptions & { json?: boolean };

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
    const policy = settings.security === undefined ? {} : settings.security;
    const report = scanSecurity(repoRoot, options, policy);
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
      printSecurityReport(report);
    process.exitCode = report.exitCode;
  })
  .parse();
