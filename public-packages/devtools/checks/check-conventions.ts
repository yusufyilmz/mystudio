import { existsSync, realpathSync } from "node:fs";
import { resolve } from "node:path";

import { Command, Option } from "commander";

import { repoRoot } from "../shared/repository/repository.ts";
import { readSettings } from "../shared/settings.ts";
import { resolveConventionRules } from "./conventions/config.ts";
import { applyFixPlan, destinationFiles } from "./conventions/fix.ts";
import {
  type FixPlan,
  planFixes,
  readControl,
  validateControls,
} from "./conventions/plan-fixes.ts";
import { printFindings, printRuleCatalog } from "./conventions/report.ts";
import { matchesRule, type Rule, ruleNames, type Severity } from "./conventions/rules.ts";
import {
  compareFindings,
  type Finding,
  type ScanResult,
  scanConventions,
} from "./conventions/scan.ts";
import { normalizeScope } from "./conventions/scope.ts";

type Options = {
  root?: string;
  path?: string;
  rule?: string;
  changed?: boolean;
  all?: boolean;
  packageAlias?: string;
  json?: boolean;
  strict?: boolean;
  errors?: boolean;
  warnings?: boolean;
  info?: boolean;
  fix?: boolean;
  dryRun?: boolean;
  listRules?: boolean;
  explain?: Rule;
  report?: boolean;
};

function severityOf(options: Options, staged: boolean): Severity | undefined {
  const values: Severity[] = [];
  if (options.errors) values.push("error");
  if (options.warnings) values.push("warning");
  if (options.info) values.push("info");
  if (values.length > 1)
    throw new Error("Choose one severity filter, or omit filters to include all diagnostics.");
  return values[0] ?? (staged ? "error" : undefined);
}

function checkOptions(options: Options, staged: boolean) {
  if (options.packageAlias && !/^[@#][a-zA-Z0-9_-]+\/$/.test(options.packageAlias))
    throw new Error("Package alias must be a prefix such as @ui/ or #ui/.");
  if (options.all && !options.changed) throw new Error("--all needs --changed.");
  if (options.listRules && options.explain) throw new Error("Choose --list-rules or --explain.");
  if ((options.listRules || options.explain) && (options.fix || options.dryRun))
    throw new Error("Rule inspection cannot be combined with fix flags.");
  if (staged && options.fix && !options.dryRun) throw new Error("Cannot fix a staged snapshot.");
}

function apply(
  scan: ScanResult,
  plan: FixPlan,
  scanOptions: Parameters<typeof scanConventions>[0],
): Finding[] {
  const files = destinationFiles(plan);
  if (!files.size) return scan.findings;
  const { root, policy, settings } = scanOptions;
  const baseline = scanConventions({
    ...scanOptions,
    changed: false,
    previousFacts: scan.readFacts,
    rule: undefined,
    severity: "error",
    verifyFiles: [...files.keys()],
  });
  const errors = new Set(
    baseline.findings.map(
      ({ file, rule, message }) => `${files.get(file) ?? file}\0${rule}\0${message}`,
    ),
  );
  const primary = new Set(
    [...scan.files, ...scan.findings.map(({ file }) => file)].map(
      (file) => files.get(file) ?? file,
    ),
  );
  function checkWorkspace() {
    const current = resolveConventionRules(
      root,
      readSettings(root).conventions,
      policy.manifests.length > 0,
    );
    if (current.workspaceIdentity !== policy.workspaceIdentity)
      throw new Error("Workspace membership changed while planning fixes");
    return current;
  }
  checkWorkspace();
  return applyFixPlan(root, plan, () => {
    const currentPolicy = checkWorkspace();
    const verified = scanConventions({
      ...scanOptions,
      changed: false,
      policy: currentPolicy,
      rule: undefined,
      settings,
      severity: undefined,
      verifyFiles: [...files.values()],
    });
    const verifyResolver = verified.getResolver();
    for (const edit of plan.edits) {
      const file = files.get(edit.file) ?? edit.file;
      if (verifyResolver.repairTarget(file, edit.value) !== edit.target)
        throw new Error(`Could not verify an import repair in ${file}`);
    }
    for (const file of files.values()) {
      if (verified.readFacts(file).failure)
        throw new Error(`Could not verify modified source in ${file}`);
    }
    const regression = verified.findings.find(
      ({ file, rule, message, severity }) =>
        severity === "error" && !errors.has(`${file}\0${rule}\0${message}`),
    );
    if (regression) throw new Error(`Fix introduced ${regression.rule} in ${regression.file}`);
    const selected = verified.findings.filter(
      ({ file, rule, severity }) =>
        primary.has(file) &&
        matchesRule(rule, scanOptions.rule) &&
        (!scanOptions.severity || scanOptions.severity === severity),
    );
    return [...scan.findings.filter(({ file }) => !files.has(file)), ...selected].sort(
      compareFindings,
    );
  });
}

function main(options: Options) {
  const snapshot = process.env.STAGED_CHECK_ROOT;
  const root = realpathSync(resolve(options.root ?? snapshot ?? repoRoot));
  const staged = Boolean(
    snapshot && (!options.root || (existsSync(snapshot) && root === realpathSync(snapshot))),
  );
  checkOptions(options, staged);
  const severity = severityOf(options, staged);
  const path = normalizeScope(root, options.path ?? ".");
  const settingsRevision = readControl(root, "repo-cli.json");
  const settings = readSettings(root);
  const discovery = Boolean(options.listRules || options.explain);
  const policy = resolveConventionRules(root, settings.conventions, discovery || options.report);
  if (discovery) {
    printRuleCatalog({
      explain: options.explain,
      json: options.json,
      path: options.path === undefined ? undefined : path,
      policy,
      root,
    });
    return;
  }
  const scanOptions = {
    base: options.all ? (settings.pr?.base ?? "origin/main") : undefined,
    changed: options.changed,
    packageAlias: options.packageAlias,
    path,
    policy,
    root,
    rule: options.rule,
    settings,
    severity,
  };
  const scan = scanConventions(scanOptions);
  const plan = options.fix || options.dryRun ? planFixes(scan, policy.manifests) : undefined;
  if (plan) {
    plan.controls.set("repo-cli.json", settingsRevision);
    validateControls(root, plan);
  }
  const applied = Boolean(options.fix && !options.dryRun);
  const findings = applied && plan ? apply(scan, plan, scanOptions) : scan.findings;
  process.exitCode = printFindings({
    applied,
    findings,
    json: options.json,
    plan,
    policy,
    primary: new Set(scan.files),
    report: options.report,
    scope: {
      branch: Boolean(options.all),
      changed: Boolean(options.changed),
      files: scan.files.length,
      path,
    },
    strict: options.strict,
  });
}

try {
  new Command("devtools check conventions")
    .description(
      "Report source naming, companion and test-support violations (read-only by default)",
    )
    .option(
      "--root <directory>",
      "Project root; defaults to the staged snapshot or caller repository",
    )
    .option("--path <path>", "Repository-relative scope")
    .addOption(
      new Option(
        "--rule <rule>",
        "Filter by rule; import-paths selects both relative import rules",
      ).choices([...ruleNames, "import-paths"]),
    )
    .option(
      "--package-alias <prefix>",
      "Opt in to package-local aliases, e.g. @ui/ (requires build support)",
    )
    .option(
      "--changed",
      "Check staged, unstaged and untracked changes and their impacted references",
    )
    .option("--all", "With --changed, also include commits since the pull request base")
    .option("--json", "Emit JSON diagnostics")
    .option("--error, --errors", "Show and fix errors only")
    .option("--warning, --warnings", "Show and fix warnings only")
    .option("--info", "Show informational suggestions only")
    .option("--strict", "Fail on warnings as well as errors")
    .option("--fix", "Apply conservative filename and import fixes")
    .option("--dry-run", "Preview fixes without writing")
    .option("--list-rules", "List conventions rules and applicable settings")
    .addOption(
      new Option("--explain <rule>", "Explain a rule and its applicable settings").choices(
        ruleNames,
      ),
    )
    .option("--report", "Include scope, totals, settings and fix details")
    .action(main)
    .parse();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
