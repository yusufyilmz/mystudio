import { parseArgs } from "node:util";

import { childOutput } from "../../shared/logger/child-output.ts";
import { writeCommandReport } from "../../shared/logger/command-report.ts";
import { executeSkillOperations, previewSkillOperations } from "../skills/management.ts";
import { clean, inventory, toggle, workspace } from "./inventory.ts";
import { printReport, report } from "./report.ts";
import { serve } from "./server.ts";
import type { Page } from "./view.ts";

export async function run(page: Page, args = process.argv.slice(2)) {
  try {
    const { values } = parseArgs({
      args,
      options: {
        cli: { type: "boolean" },
        cwd: { type: "string" },
        days: { default: "7", type: "string" },
        disable: { type: "string" },
        enable: { type: "string" },
        filter: { type: "string" },
        help: { short: "h", type: "boolean" },
        "no-open": { type: "boolean" },
        search: { type: "string" },
        web: { type: "boolean" },
      },
    });
    if (values.help) {
      console.log(
        `Usage: devtools ${page} [options]

  --web               Open the local dashboard (default)
  --no-open           Print its URL without launching a browser
  --cli               Print results in the terminal
  --cwd <path>        Inspect this folder instead of the current directory
  --days <1|7|30>     Usage period in days (default 7)` +
          (page === "ai-report"
            ? ""
            : `

  --filter <state>    all, enabled or disabled (terminal)
  --search <text>     Match name, description or path (terminal)
  --enable <id>       Restore a disabled file
  --disable <id>      Rename the file with a .devtools-disabled suffix
  Changes affect shared paths and Git status. Restart the AI session afterwards.`),
      );
      return;
    }
    const { enable, disable, search, filter } = values;
    const specific = [enable, disable, search, filter].some((v) => v !== undefined);
    const machine = childOutput.format === "json" || childOutput.format === "ai";
    const terminal = machine || values.cli || specific;
    if (page === "ai-report" && specific)
      throw new Error("Inventory options apply only to skills and agents.");
    if (terminal && (values.web || values["no-open"]))
      throw new Error("Choose either web or terminal options.");
    if (enable !== undefined && disable !== undefined)
      throw new Error("Choose one change at a time.");
    if (!["all", "enabled", "disabled"].includes(filter ?? "all"))
      throw new Error("Invalid filter.");
    if (!["1", "7", "30"].includes(values.days)) throw new Error("Choose 1, 7 or 30 days.");
    const days = Number(values.days);
    const ws = workspace(values.cwd ?? process.cwd());
    if (!terminal) {
      await serve(page, ws, days, !values["no-open"]);
      return;
    }
    if (!machine) console.log(`Devtools · ${page} · ${clean(ws.cwd)}`);
    if (page === "ai-report") {
      const usage = await report(ws, days);
      if (!writeCommandReport(usage)) printReport(usage);
      return;
    }
    const id = enable ?? disable;
    if (id !== undefined) {
      const file =
        page === "skills"
          ? toggleInstalledSkill(ws, id, enable !== undefined)
          : toggle(page, ws, id, enable !== undefined);
      const message = `${enable ? "Enabled" : "Disabled"} ${clean(file)}. Restart your AI session.`;
      if (!writeCommandReport({ enabled: enable !== undefined, message, path: clean(file) }))
        console.log(message);
      return;
    }
    const rows = inventory(page, ws).filter(
      (item) =>
        (!filter || filter === "all" || item.enabled === (filter === "enabled")) &&
        (!search ||
          [item.name, item.description, item.path].some((s) =>
            s.toLowerCase().includes(search.toLowerCase()),
          )),
    );
    if (machine) {
      writeCommandReport(
        rows.map((row) => ({
          ...row,
          description: clean(row.description),
          name: clean(row.name),
          note: clean(row.note),
          path: clean(row.path),
        })),
      );
      return;
    }
    console.log(
      `${rows.length} items · Use --disable <id> or --enable <id> to rename a file for all linked tools.`,
    );
    for (const row of rows) {
      console.log(
        `\n${row.id}  ${row.enabled ? "enabled " : "disabled"}  ${row.name} · ${row.scope} · ${row.sources.join(", ")}`,
      );
      console.log(
        `  ${row.description}\n  ${clean(row.path)}${row.enabled ? "" : ".devtools-disabled"}`,
      );
      if (row.note) console.log(`  ${row.note}`);
    }
  } catch (error) {
    console.error(clean(error instanceof Error ? error.message : String(error)));
    process.exitCode = 1;
  }
}

function toggleInstalledSkill(ws: ReturnType<typeof workspace>, id: string, enabled: boolean) {
  const operations = previewSkillOperations(ws, [
    { action: enabled ? "enable" : "disable", by: "id", selector: id },
  ]);
  const [result] = executeSkillOperations(ws, operations);
  if (result?.status !== "changed")
    throw new Error(result?.message || "Skill already has that state.");
  return result.path;
}
