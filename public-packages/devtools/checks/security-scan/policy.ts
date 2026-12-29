import { matchesGlob } from "node:path";

import type { SecuritySettings } from "../../shared/settings.ts";
import type { Finding } from "./rules.ts";

export function validatePolicy(policy: SecuritySettings) {
  const keys = ["forbiddenFiles", "forbiddenDependencies", "allowedPublishRegistries"];
  if (!policy || typeof policy !== "object" || Array.isArray(policy)) return false;
  return Object.entries(policy).every(
    ([key, entries]) =>
      keys.includes(key) &&
      Array.isArray(entries) &&
      entries.every((value) => typeof value === "string" && value.trim().length > 0),
  );
}

export function checkFilePolicy(file: string, policy: SecuritySettings, findings: Finding[]) {
  if (policy.forbiddenFiles?.some((pattern) => matchesGlob(file, pattern))) {
    findings.push({
      file,
      message: "Remove this file from Git or the package according to repo-cli.json.",
      rule: "forbidden-file",
      severity: "error",
    });
  }
}

type Manifest = {
  private?: boolean;
  publishConfig?: { registry?: string };
} & Partial<
  Record<
    "dependencies" | "devDependencies" | "peerDependencies" | "optionalDependencies",
    Record<string, string>
  >
>;

export function checkManifestPolicy(
  file: string,
  pkg: Manifest,
  policy: SecuritySettings,
  findings: Finding[],
) {
  const names = [
    pkg.dependencies,
    pkg.devDependencies,
    pkg.peerDependencies,
    pkg.optionalDependencies,
  ].flatMap((deps) => Object.keys(deps ?? {}));
  for (const [index, name] of (policy.forbiddenDependencies ?? []).entries()) {
    if (names.includes(name))
      findings.push({
        file,
        message: `Remove the dependency listed at security.forbiddenDependencies[${index}] in repo-cli.json.`,
        rule: "forbidden-dependency",
        severity: "error",
      });
  }
  const allowed = policy.allowedPublishRegistries;
  const registry = pkg.publishConfig?.registry;
  if (allowed && pkg.private !== true && (!registry || !allowed.includes(registry))) {
    findings.push({
      file,
      message: "Set publishConfig.registry to an approved registry from repo-cli.json.",
      rule: "publish-registry-policy",
      severity: "error",
    });
  }
}
