import { lstatSync } from "node:fs";
import { basename, join, matchesGlob } from "node:path";

import { manifest } from "../../repository/pr/staged.ts";

// Use lint-staged's manifest to select files for read-only checks.
export function stagedLintFiles(directory: string, paths: string[], tool: string): string[] {
  const rules: Record<string, string[]> = manifest(directory)["lint-staged"];
  const patterns = Object.entries(rules)
    .filter(([, commands]) => commands.some((cmd) => cmd.startsWith(`${tool} `)))
    .map(([pattern]) => pattern);
  return paths.filter(
    (file) =>
      patterns.some((pattern) => matchesGlob(basename(file), pattern)) &&
      lstatSync(join(directory, file), { throwIfNoEntry: false })?.isFile(),
  );
}
