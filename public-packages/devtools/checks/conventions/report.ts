import { statSync } from "node:fs";

import { childOutput } from "../../shared/logger/child-output.ts";
import { writeCommandReport } from "../../shared/logger/command-report.ts";
import { createCliLogger } from "../../shared/logger/log.ts";
import { projectPath } from "../../shared/repository/project.ts";
import type { Violation } from "./check.ts";
import type { ConventionPolicy } from "./config.ts";
import type { FixPlan } from "./plan-fixes.ts";
import { type Rule, ruleNames, rules } from "./rules.ts";
import type { Finding } from "./scan.ts";

const log = createCliLogger({ category: "conventions", stream: process.stderr });

function diagnostic({
  file,
  rule,
  severity,
  message,
  suggestion,
  replacement,
  line,
  column,
}: Finding): Violation {
  return { column, file, line, message, replacement, rule, severity, suggestion };
}

export function printRuleCatalog({
  root,
  path,
  policy,
  explain,
  json,
}: {
  root: string;
  path?: string;
  policy: ConventionPolicy;
  explain?: Rule;
  json?: boolean;
}) {
  const directory =
    path === undefined ||
    statSync(projectPath(root, path), { throwIfNoEntry: false })?.isDirectory() === true;
  const data = (explain ? [explain] : ruleNames).map((id) => ({
    id,
    ...rules[id],
    builtinLevel: rules[id].severity,
    ...policy.resolve(path ?? ".", id),
    ...(directory ? { ignoredBy: [], patterns: policy.ignores(path ?? ".", id, true) } : {}),
    ...(path === undefined ? { overrides: policy.overrides(id) } : {}),
  }));
  const payload = explain ? data[0] : data;
  if (writeCommandReport(payload, { legacyJson: json })) return;
  for (const rule of data) {
    const source = rule.source === "package" ? rule.packageName : rule.source;
    log.info(
      `${rule.id} (${rule.group}) ${rule.level} from ${source}; built-in ${rule.builtinLevel}; fix: ${rule.fix}`,
    );
    log.info(rule.description);
    log.info(rule.example);
    for (const ignored of rule.ignoredBy)
      log.info(`Ignored by ${ignored.scope} pattern ${ignored.pattern} (base ${ignored.base})`);
    for (const pattern of rule.patterns ?? [])
      log.info(`${pattern.scope} ignore ${pattern.pattern} (base ${pattern.base})`);
    for (const override of rule.overrides ?? []) {
      log.info(`${override.path}: ${override.level}`);
      for (const pattern of override.patterns.filter(({ scope }) => scope === "package"))
        log.info(`  ignore ${pattern.pattern} (base ${pattern.base})`);
    }
  }
}

function fixSummary(plan: FixPlan, primary: ReadonlySet<string>, applied: boolean) {
  const counts = new Map<string, number>();
  for (const { file } of plan.edits) counts.set(file, (counts.get(file) ?? 0) + 1);
  const status = applied ? "applied" : "proposed";
  const moves = plan.moves.map((move) => ({ ...move, dependent: !primary.has(move.from) }));
  const edits = [...counts].map(([file, count]) => ({
    count,
    dependent: !primary.has(file),
    file,
  }));
  const notes = [
    ...moves.map(({ from, to }) => `${applied ? "Renamed" : "Would rename"} ${from} -> ${to}`),
    ...edits.map(({ file, count }) => `${file}: ${count} reference edit(s) ${status}`),
    ...new Set(plan.notes),
  ];
  return {
    fixes: { blocked: plan.blocked, edits, moves, status },
    notes,
    problems: plan.blocked.map(({ file, reason }) => `Skipped ${file}: ${reason}`),
  };
}

export function printFindings({
  findings,
  policy,
  scope,
  json,
  report,
  plan,
  primary,
  applied,
  strict,
}: {
  findings: Finding[];
  policy: ConventionPolicy;
  scope: { path: string; changed: boolean; branch: boolean; files: number };
  json?: boolean;
  report?: boolean;
  plan?: FixPlan;
  primary: ReadonlySet<string>;
  applied: boolean;
  strict?: boolean;
}) {
  const selected = findings.map(diagnostic);
  const totals = { error: 0, info: 0, warning: 0 };
  for (const issue of selected) totals[issue.severity]++;
  const result = plan ? fixSummary(plan, primary, applied) : undefined;
  const payload = report
    ? {
        findings: selected.map((issue) => ({
          ...issue,
          setting: policy.resolve(issue.file, issue.rule),
        })),
        fixes: result?.fixes ?? { blocked: [], edits: [], moves: [], status: "none" },
        schemaVersion: 1,
        scope,
        totals,
      }
    : selected;
  if (
    !writeCommandReport(payload, {
      findings: selected,
      legacyJson: json,
      notes: result?.notes,
      problems: result?.problems,
    })
  ) {
    let lastFile: string | undefined;
    for (const issue of selected) {
      if (lastFile !== issue.file) log.info(issue.file);
      lastFile = issue.file;
      const location = issue.line === undefined ? "" : `${issue.line}:${issue.column} `;
      const correction = issue.suggestion ?? issue.replacement;
      log[issue.severity === "warning" ? "warn" : issue.severity](
        `  ${location}${issue.rule}: ${issue.message}${correction ? ` (${correction})` : ""}`,
      );
    }
    log.info(`${totals.error} error(s), ${totals.warning} warning(s), ${totals.info} info(s)`);
  }
  // Keep fix progress on stderr when stdout carries the native JSON report.
  if (result && childOutput.format !== "ai") {
    for (const note of result.notes) log.info(note);
    for (const problem of result.problems) log.warn(problem);
  }
  return totals.error > 0 || (strict && totals.warning > 0) ? 1 : 0;
}
