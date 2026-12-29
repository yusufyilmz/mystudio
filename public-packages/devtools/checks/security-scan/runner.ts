import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, relative, resolve, sep } from "node:path";

import { projectPath } from "../../shared/repository/project.ts";
import { hasObviousSecret } from "../../shared/secret-scan.ts";
import type { Finding } from "./rules.ts";

export type ToolInput = { root: string; files: string[]; findings: Finding[] };

export class ToolUnavailable extends Error {}

export function temporary<T>(use: (dir: string) => T) {
  const dir = mkdtempSync(join(tmpdir(), "devtools-security-"));
  try {
    return use(dir);
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
}

// Directory scanners must see exactly the selected text files, never ignored siblings or symlinks.
export function snapshot({ root, files }: ToolInput, run: (dir: string) => void) {
  temporary((dir) => {
    for (const file of files) {
      const target = join(dir, file);
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(projectPath(root, file), target);
    }
    run(dir);
  });
}

// Never pipe child output to the terminal. Reports can include raw credentials and source snippets.
export function runJson(
  root: string,
  cwd: string,
  command: string,
  args: string[],
  findingCode?: number,
) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      PATH: [join(root, "node_modules/.bin"), process.env.PATH].join(delimiter),
    },
    maxBuffer: 32 * 1024 * 1024,
    timeout: 90_000,
  });
  if (result.error && "code" in result.error && result.error.code === "ENOENT")
    throw new ToolUnavailable();
  if (
    result.error ||
    result.status === null ||
    (result.status !== 0 && result.status !== findingCode)
  ) {
    throw new Error("Scanner unavailable or failed");
  }
  return { data: JSON.parse(result.stdout), flagged: result.status !== 0 };
}

export function records(list: unknown, flagged = false): Record<string, any>[] {
  if (!Array.isArray(list) || (flagged && !list.length)) throw new Error("Invalid scanner report");
  return list;
}

export function ruleId(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^[a-zA-Z0-9._/-]{1,120}$/.test(value) ||
    hasObviousSecret(value)
  ) {
    throw new Error("Invalid rule ID");
  }
  return value;
}

export function reportLocation(dir: string, selected: Set<string>, path: string, line?: number) {
  const file = relative(dir, resolve(dir, path)).split(sep).join("/");
  if (!selected.has(file)) throw new Error("Unrecognized scanner path");
  return { file, line: line && Number.isSafeInteger(line) && line > 0 ? line : undefined };
}
