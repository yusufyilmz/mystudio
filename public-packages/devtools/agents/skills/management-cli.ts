import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";

import type { Command } from "commander";

import { writeCommandReport } from "../../shared/logger/command-report.ts";
import { clean, inventory, workspace } from "../dashboard/inventory.ts";
import { parseCleanupPlan, resolveCleanupPlan } from "./cleanup-plan.ts";
import { skillCommandDescriptions } from "./command-descriptions.ts";
import {
  executeSkillOperations,
  filterSkills,
  previewSkillOperations,
  resolveScope,
  type ScopeOptions,
  type SkillOperation,
  type SkillResult,
} from "./management.ts";
import { enrichSkills, normalizeSource, sourceLabel } from "./registry.ts";
import {
  type ExternalInstall,
  installExternalSkills,
  previewExternalInstall,
  searchExternalSkills,
} from "./registry-install.ts";

type InventoryOptions = ScopeOptions & {
  cwd: string;
  filter?: string;
  json?: boolean;
  search?: string;
  dryRun?: boolean;
  yes?: boolean;
  source?: string;
};

function withScope(command: Command) {
  return command
    .option("--cwd <path>", "Inspect this folder", process.cwd())
    .option("--scope <scope>", "Project, user, folder or system scope")
    .option("--global", "User scope")
    .option("--project", "Project scope");
}

async function run(handler: () => void | Promise<void>) {
  try {
    await handler();
  } catch (error) {
    console.error(clean(error instanceof Error ? error.message : "Skill command failed."));
    process.exitCode = 1;
  }
}

function printResults(results: SkillResult[]) {
  for (const result of results) {
    const { action, message, name, path, scope, status, linkedClients } = result;
    console.log(
      `${status} · ${action} ${clean(name)} · ${scope} · ${clean(path)} · ${linkedClients} linked clients${message ? ` · ${message}` : ""}`,
    );
  }
  if (results.some(({ status }) => status === "failed")) process.exitCode = 1;
}

async function applyOperations(
  ws: ReturnType<typeof workspace>,
  operations: SkillOperation[],
  { dryRun, yes }: InventoryOptions,
) {
  if (dryRun && yes) throw new Error("Choose either --dry-run or --yes.");
  const removes = operations.some(({ action }) => action === "remove");
  if (removes || dryRun) {
    const preview = executeSkillOperations(ws, operations, { dryRun: true });
    printResults(preview);
    if (dryRun || preview.some(({ status }) => status === "failed")) return;
  }
  if (removes && !yes) {
    if (!process.stdin.isTTY)
      throw new Error(
        "Permanent removal requires confirmation. Pass --yes to approve the preview.",
      );
    const prompt = createInterface({ input: process.stdin, output: process.stderr });
    try {
      if (
        (
          await prompt.question(
            "Permanently remove the listed skills? User skills affect all projects. [y/N] ",
          )
        )
          .trim()
          .toLowerCase() !== "y"
      ) {
        console.log("Removal canceled.");
        return;
      }
    } finally {
      prompt.close();
    }
  }
  printResults(executeSkillOperations(ws, operations, { confirmed: removes }));
}

export async function runExternalInstall(
  ws: ReturnType<typeof workspace>,
  request: ExternalInstall,
  { dryRun, yes }: Pick<InventoryOptions, "dryRun" | "yes">,
) {
  if (dryRun && yes) throw new Error("Choose either --dry-run or --yes.");
  const preview = await previewExternalInstall(ws, request);
  console.log(`Available: ${preview.available.join(", ")}`);
  console.log(
    `${preview.source} · ${preview.scope === "global" ? "User" : "Project"} · ${preview.skills.join(", ")} · ${preview.agents.join(", ")}`,
  );
  if (dryRun) return;
  if (!yes) {
    if (!process.stdin.isTTY)
      throw new Error("Pass --yes to approve the external install preview.");
    const prompt = createInterface({ input: process.stdin, output: process.stderr });
    try {
      if (
        (await prompt.question("Install these exact skills? [y/N] ")).trim().toLowerCase() !== "y"
      )
        return;
    } finally {
      prompt.close();
    }
  }
  const results = await installExternalSkills(ws, request);
  for (const row of results) console.log(`${row.status} · ${row.name} · ${row.agent}`);
  if (results.some(({ status }) => status !== "changed")) process.exitCode = 1;
}

export function registerSkillManagement(program: Command) {
  withScope(program.command("list").alias("ls").description(skillCommandDescriptions.list))
    .option("--json", "Write an inventory JSON array")
    .option("--filter <state>", "all, enabled or disabled")
    .option("--search <text>", "Match name, description or path")
    .option("--source <repository>", "Filter by exact normalized source")
    .action((options: InventoryOptions) =>
      run(() => {
        const scope = resolveScope(options);
        const ws = workspace(options.cwd);
        const source = options.source === undefined ? undefined : normalizeSource(options.source);
        if (options.source !== undefined && !source) throw new Error("Invalid source filter.");
        const rows = filterSkills(enrichSkills(inventory("skills", ws), ws), { ...options, scope })
          .filter((item) => !source || item.sourceKey === source)
          .sort(
            (left, right) =>
              left.scope.localeCompare(right.scope) ||
              left.name.localeCompare(right.name) ||
              left.path.localeCompare(right.path),
          );
        if (writeCommandReport(rows, { legacyJson: options.json })) return;
        console.log(`${rows.length} skills`);
        for (const row of rows)
          console.log(
            `${row.id} · ${clean(row.name)} · ${row.scope} · ${row.enabled ? "enabled" : "disabled"} · ${clean(row.path)} · ${sourceLabel(row.sourceKey)}${row.note ? ` · ${row.note}` : ""}`,
          );
      }),
    );

  program
    .command("find")
    .description(skillCommandDescriptions.find)
    .argument("[query]", "Search terms")
    .option("--owner <name>", "Filter to a GitHub owner")
    .action((query: string | undefined, options: { owner?: string }) =>
      run(async () => {
        let keyword = query;
        if (!keyword) {
          if (!process.stdin.isTTY) throw new Error("Supply a query or visit https://skills.sh/.");
          const prompt = createInterface({ input: process.stdin, output: process.stderr });
          try {
            keyword = (await prompt.question("Find skills: ")).trim();
          } finally {
            prompt.close();
          }
          if (!keyword) return;
        }
        const matches = await searchExternalSkills(keyword, options.owner);
        if (!matches.length) console.log("No matching skills. Browse https://skills.sh/.");
        for (const row of matches) console.log(`${row.name} · ${row.source}`);
      }),
    );

  withScope(program.command("apply").description(skillCommandDescriptions.apply))
    .argument("<plan>", "JSON plan file")
    .option("--dry-run", "Preview without writing")
    .option("--yes", "Confirm permanent removal")
    .action((file: string, options: InventoryOptions) =>
      run(() => {
        const ws = workspace(options.cwd);
        let input: unknown;
        try {
          input = JSON.parse(readFileSync(resolve(ws.cwd, file), "utf8"));
        } catch {
          throw new Error("Cannot read the cleanup plan as JSON.");
        }
        const operations = resolveCleanupPlan(ws, parseCleanupPlan(input), resolveScope(options));
        return applyOperations(ws, operations, options);
      }),
    );

  for (const action of ["enable", "disable", "remove"] as const) {
    const command = program.command(action).description(skillCommandDescriptions[action]);
    if (action === "remove") command.alias("delete").option("--yes", "Confirm permanent removal");
    withScope(command)
      .argument("<skills...>", "Exact names or inventory IDs")
      .option("--dry-run", "Preview without writing")
      .action((selectors: string[], options: InventoryOptions) =>
        run(() => {
          const ws = workspace(options.cwd);
          const scope = resolveScope(options);
          const operations = previewSkillOperations(
            ws,
            selectors.map((selector) => ({ action, scope, selector })),
          );
          return applyOperations(ws, operations, options);
        }),
      );
  }
}
