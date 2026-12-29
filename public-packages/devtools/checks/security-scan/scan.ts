import type { SecuritySettings } from "../../shared/settings.ts";
import { auditDependencies } from "../security/audit.ts";
import { type Selection, scanFiles } from "./files.ts";
import { validatePolicy } from "./policy.ts";
import { runTools, type ToolOptions } from "./tools.ts";

export type ScanOptions = Selection & ToolOptions & { audit?: boolean; strict?: boolean };

export function scanSecurity(root: string, options: ScanOptions, policy: SecuritySettings) {
  const valid = validatePolicy(policy);
  let scanned: ReturnType<typeof scanFiles>;
  try {
    if (!valid) throw new Error("Invalid policy");
    scanned = scanFiles(root, options, policy);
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
    { files: inputs, findings: local.findings, root },
    options,
    policy,
    local.problems,
  );
  const audit = options.audit ? auditDependencies(root) : null;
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

export type SecurityReport = ReturnType<typeof scanSecurity>;
