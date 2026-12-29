import type { SecuritySettings } from "../../shared/settings.ts";
import { inspectPack, packageManifests } from "./pack.ts";
import { type ToolInput, ToolUnavailable } from "./runner.ts";
import { biome, gitleaks, osv, zizmor } from "./scanners.ts";

export type ToolOptions = {
  extended?: boolean;
  gitleaks?: boolean;
  biome?: boolean;
  pack?: boolean;
  zizmor?: boolean;
  osv?: boolean;
  osvOffline?: boolean;
};

type Result = {
  name: string;
  inputs: number;
  status: "passed" | "info" | "findings" | "incomplete" | "no-inputs";
};

export function runTools(
  input: ToolInput,
  options: ToolOptions,
  policy: SecuritySettings,
  problems: string[],
) {
  const { root, files, findings } = input;
  const results: Result[] = [];
  function run(name: string, select: () => string[], check: (input: ToolInput) => void) {
    const result: Result = { inputs: 0, name, status: "incomplete" };
    results.push(result);
    try {
      const selected = select();
      result.inputs = selected.length;
      if (!selected.length) {
        result.status = "no-inputs";
        return;
      }
      const before = findings.length;
      check({ files: selected, findings, root });
      const added = findings.slice(before);
      result.status = added.some((item) => item.severity !== "info")
        ? "findings"
        : added.length
          ? "info"
          : "passed";
    } catch (error) {
      if (error instanceof ToolUnavailable)
        problems.push(`${name} unavailable. Install it locally or add it to PATH.`);
      else if (name === "osv-scanner" && options.osvOffline)
        problems.push("OSV-Scanner incomplete. Check the cached database and selected lockfiles.");
      else problems.push(`${name} incomplete. Check inputs and tool configuration.`);
    }
  }

  if (options.extended || options.gitleaks) run("gitleaks", () => files, gitleaks);
  if (options.extended || options.biome) {
    run("biome", () => files.filter((file) => /\.[cm]?[jt]sx?$/.test(file)), biome);
  }
  if (options.extended || options.zizmor) {
    run(
      "zizmor",
      () =>
        files.filter((file) =>
          /^(?:\.github\/workflows\/[^/]+|(?:.*\/)?action)\.ya?ml$/.test(file),
        ),
      zizmor,
    );
  }
  if (options.extended || options.pack) {
    run(
      "npm pack",
      () => packageManifests(root, files),
      (selected) => inspectPack(selected, policy, new Set(files)),
    );
  }
  if (options.osv || options.osvOffline) {
    run(
      "osv-scanner",
      () =>
        files.filter((file) =>
          /(?:^|\/)(?:package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/.test(file),
        ),
      (selected) => osv(selected, Boolean(options.osvOffline)),
    );
  }
  return results;
}
