import { spawnSync } from "node:child_process";

import { scriptManager } from "../../shared/cli/run.ts";

export function auditCommand(root: string, prod = false): [string, string[]] {
  const manager = scriptManager(root);
  const production = manager === "npm" ? "--omit=dev" : "--prod";
  return [manager, ["audit", ...(prod ? [production] : []), "--audit-level", "high"]];
}

// Never forward registry responses, command errors or package metadata to the report.
export function auditDependencies(root: string) {
  try {
    const [manager, args] = auditCommand(root);
    const { status, stdout } = spawnSync(manager, [...args, "--json"], {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      timeout: 60_000,
    });
    const report = JSON.parse(stdout);
    const { high, critical } = report.metadata.vulnerabilities;
    if (report.error || ![high, critical].every((n) => Number.isSafeInteger(n) && n >= 0))
      return null;
    if (status !== 0 && (status !== 1 || high + critical === 0)) return null;
    return { critical: Number(critical), high: Number(high) };
  } catch {
    return null;
  }
}
