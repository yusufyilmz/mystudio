import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, posix } from "node:path";

import { projectPath } from "../../shared/repository/project.ts";
import { hasObviousSecret } from "../../shared/secret-scan.ts";
import type { SecuritySettings } from "../../shared/settings.ts";
import { checkFilePolicy } from "./policy.ts";
import { records, runJson, type ToolInput, temporary } from "./runner.ts";

// Changing a source file can change its package, even when package.json itself did not change.
export function packageManifests(root: string, inputs: string[]) {
  const visited = new Set<string>();
  const manifests: string[] = [];
  for (const input of inputs) {
    let dir = posix.dirname(input);
    while (!visited.has(dir)) {
      visited.add(dir);
      const file = posix.join(dir, "package.json");
      const path = projectPath(root, file);
      if (existsSync(path)) {
        const pkg = JSON.parse(readFileSync(path, "utf8"));
        if (pkg.private !== true) manifests.push(file);
        break;
      }
      dir = posix.dirname(dir);
    }
  }
  return manifests.sort();
}

function sensitive(file: string) {
  const name = basename(file);
  return (
    (/^\.env($|\.)/i.test(name) && !/\.(example|sample|template)$/i.test(name)) ||
    /^(?:\.npmrc|\.netrc|id_rsa|id_ed25519)$|\.(?:p12|pfx|key)$/i.test(name)
  );
}

function checkExtraFile(path: string, file: string, findings: ToolInput["findings"]) {
  const info = statSync(path);
  if (!info.isFile() || info.size > 5 * 1024 * 1024) throw new Error("Unreadable package entry");
  const data = readFileSync(path);
  if (!data.includes(0) && hasObviousSecret(data.toString("utf8"))) {
    findings.push({
      file,
      message: "Remove the credential from the npm package and rotate it if exposed.",
      rule: "pack/possible-secret",
      severity: "error",
    });
  }
}

export function inspectPack(
  { root, files, findings }: ToolInput,
  policy: SecuritySettings,
  scanned: Set<string>,
) {
  temporary((cache) => {
    for (const manifest of files) {
      const dir = posix.dirname(manifest);
      const cwd = projectPath(root, dir);
      // npm computes the archive in memory. Do not write a tarball or invoke prepack/prepare scripts.
      const { data } = runJson(root, cwd, "npm", [
        "pack",
        "--dry-run",
        "--json",
        "--ignore-scripts",
        "--offline",
        "--workspaces=false",
        "--cache",
        cache,
      ]);
      const [pack] = records(data, true);
      if (data.length !== 1) throw new Error("Unexpected package count");
      for (const entry of records(pack!.files, true)) {
        const path = projectPath(cwd, entry.path);
        const file = posix.join(dir, entry.path);
        if (sensitive(file)) {
          findings.push({
            file,
            message: "Exclude this sensitive file from the npm package.",
            rule: "pack/sensitive-file",
            severity: "error",
          });
        }
        // Build output and ignored files may still be included by npm.
        if (scanned.has(file)) continue;
        checkFilePolicy(file, policy, findings);
        checkExtraFile(path, file, findings);
      }
    }
  });
}
