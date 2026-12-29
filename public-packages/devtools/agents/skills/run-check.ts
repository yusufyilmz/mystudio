import { changedPaths } from "../../repository/pr/affected.ts";
import { writeCommandReport } from "../../shared/logger/command-report.ts";
import { repoRoot } from "../../shared/repository/repository.ts";
import { changedOwners } from "./changes.ts";
import { policy } from "./discover.ts";
import { selectDocs, validateDocs } from "./docs.ts";
import { fixSkills } from "./fix.ts";
import { checkMarkdown, fixMarkdown } from "./markdown-tools.ts";
import { printReport, report } from "./report.ts";
import { validateSkills } from "./validate.ts";

export type SkillOptions = {
  affected?: boolean;
  audit?: boolean;
  base?: string;
  dryRun?: boolean;
  external?: boolean;
  fix?: boolean;
  json?: boolean;
  root?: string;
  strict?: boolean;
};

function formatSkills(result: ReturnType<typeof validateSkills>, dryRun: boolean) {
  const fix = fixSkills(result, dryRun);
  for (const file of fix.paths)
    console.log(`${dryRun ? "Would format" : "Formatted"} ${file} (YAML frontmatter)`);
  return fix.result;
}

function selection(values: SkillOptions) {
  const root = values.affected ? repoRoot : (values.root ?? process.cwd());
  const changed = values.affected ? changedPaths(values.base) : undefined;
  const owners = changed && changedOwners(root, changed);
  // Undefined owners mean an unknown or global change, so every document is checked.
  return { docs: selectDocs(root, owners && changed), owners, root };
}

async function repair(result: ReturnType<typeof validateSkills>, docs: string[], preview: boolean) {
  const entries = formatSkills(result, preview);
  const files = [...entries.files.map((file) => file.path), ...docs];
  for (const file of await fixMarkdown(entries.root, files, preview))
    console.log(`${preview ? "Would format" : "Formatted"} ${file} (Markdown)`);
  return preview ? entries : validateSkills(entries.root);
}

export async function checkSkills(values: SkillOptions): Promise<number> {
  const { docs, owners, root } = selection(values);
  if (owners?.size === 0 && !docs.length) {
    const empty = report({ entries: 0, files: [], findings: [] }, undefined, "changed");
    if (
      !writeCommandReport(empty, {
        findings: empty.findings,
        legacyJson: values.json,
        legacyPretty: false,
      })
    )
      console.info("No skill or doc changes");
    return 0;
  }
  let result = validateSkills(root, new Map(), owners);
  if (values.fix) result = await repair(result, docs, Boolean(values.dryRun));
  const audit = values.audit ? (await import("./audit.ts")).auditSkills(result) : undefined;
  const files = [...result.files.map((file) => file.path), ...docs];
  const retired = policy(result.root).retiredPackages ?? {};
  // A preview only lists what would change, so it reports no formatting failures.
  const tools = values.dryRun ? [] : await checkMarkdown(result.root, files, values.external);
  const findings = [...result.findings, ...validateDocs(result.root, docs, retired), ...tools];
  const output = report({ entries: result.entries, files, findings }, audit);
  if (!values.dryRun || output.totals.errors) {
    if (
      values.fix ||
      !writeCommandReport(output, {
        findings: output.findings,
        legacyJson: values.json,
        legacyPretty: false,
      })
    )
      printReport(output);
  }
  return output.totals.errors || (values.strict && output.totals.warnings) ? 1 : 0;
}
