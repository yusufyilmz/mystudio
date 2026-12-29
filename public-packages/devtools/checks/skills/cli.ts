import { Command, CommanderError } from "commander";

import { finding, report } from "../../agents/skills/report.ts";
import { checkSkills, type SkillOptions } from "../../agents/skills/run-check.ts";
import { baseOption } from "../../repository/pr/affected.ts";
import { hasFlag } from "../../shared/cli/output-options.ts";
import { childOutput } from "../../shared/logger/child-output.ts";
import { writeCommandReport } from "../../shared/logger/command-report.ts";

function options(args: string[]) {
  const values = new Command("devtools check skills")
    .description("Check skills and the other documents agents read")
    .option("--root <path>", "Repository root", (path, previous?: string) => {
      if (!path.trim() || previous !== undefined)
        throw new Error("Provide a single nonempty --root path.");
      return path;
    })
    .addOption(baseOption())
    .option("--affected", "Check only what the changes can affect")
    .option("--external", "Also request external links")
    .option("--audit", "Include advisory checks and token counts")
    .option("--strict", "Fail on warnings")
    .option("--json", "Write a machine-readable report")
    .option("--fix", "Format frontmatter and Markdown, and fix lint problems")
    .option("--dry-run", "Preview changes with --fix")
    .configureOutput({ writeErr: () => {} })
    .exitOverride()
    .parse(args, { from: "user" })
    .opts<SkillOptions>();
  if (
    (values.dryRun && !values.fix) ||
    (values.fix && (values.json || values.strict || values.audit || values.external))
  ) {
    throw new Error(
      "Use --dry-run only with --fix. Keep reports, audits and strict checks read-only.",
    );
  }
  if (values.affected && (values.fix || values.root !== undefined)) {
    throw new Error("Use --affected without --fix or --root.");
  }
  return values;
}

function reportFailure(args: string[], error: unknown) {
  if (error instanceof CommanderError && error.exitCode === 0) return 0;
  const legacyJson = hasFlag(args, "--json");
  if (
    legacyJson ||
    (!hasFlag(args, "--fix") && (childOutput.format === "json" || childOutput.format === "ai"))
  ) {
    const output = report({
      entries: 0,
      files: [],
      findings: [
        finding(
          ".",
          "input",
          "Unable to read project or arguments.",
          "Check --root, options, repo-cli.json and file permissions.",
        ),
      ],
    });
    writeCommandReport(output, { findings: output.findings, legacyJson, legacyPretty: false });
  } else console.error(error instanceof Error ? error.message : String(error));
  return 1;
}

export async function runSkills(args = process.argv.slice(2)) {
  try {
    return await checkSkills(options(args));
  } catch (error) {
    return reportFailure(args, error);
  }
}
if (import.meta.main) process.exitCode = await runSkills();
