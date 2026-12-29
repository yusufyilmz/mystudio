import { existsSync } from "node:fs";

import { projectPath } from "../../shared/repository/project.ts";
import { records, reportLocation, ruleId, runJson, snapshot, type ToolInput } from "./runner.ts";

export function gitleaks(input: ToolInput) {
  const { root, files, findings } = input;
  const selected = new Set(files);
  snapshot(input, (dir) => {
    const config = projectPath(root, ".gitleaks.toml");
    const ignore = projectPath(root, ".gitleaksignore");
    const { data, flagged } = runJson(
      root,
      dir,
      "gitleaks",
      [
        "dir",
        "--redact",
        "--no-banner",
        "--exit-code",
        "10",
        "--report-format",
        "json",
        "--report-path",
        "-",
        ...(existsSync(config) ? ["--config", config] : []),
        ...(existsSync(ignore) ? ["--gitleaks-ignore-path", ignore] : []),
        ".",
      ],
      10,
    );
    for (const match of records(data, flagged)) {
      findings.push({
        ...reportLocation(dir, selected, match.File, match.StartLine),
        message: "Remove the credential and rotate it if exposed.",
        rule: `gitleaks/${ruleId(match.RuleID)}`,
        severity: "error",
      });
    }
  });
}

export function biome(input: ToolInput) {
  const { root, files, findings } = input;
  const selected = new Set(files);
  // A source-only snapshot keeps unrelated lint settings and plugins out of the security pass.
  snapshot(input, (dir) => {
    const { data, flagged } = runJson(
      root,
      dir,
      "biome",
      [
        "lint",
        "--only=security",
        "--reporter=json",
        "--max-diagnostics=none",
        "--files-max-size=5242880",
        ".",
      ],
      1,
    );
    let incomplete = Boolean(data.summary?.diagnosticsNotPrinted || data.summary?.skipped);
    for (const issue of records(data.diagnostics, flagged)) {
      if (!issue.category?.startsWith("lint/security/")) {
        if (issue.severity === "error") incomplete = true;
        continue;
      }
      findings.push({
        ...reportLocation(dir, selected, issue.location.path, issue.location.start?.line),
        message: "Review this source line against the Biome security rule.",
        rule: ruleId(issue.category).replace("lint/security/", "biome/"),
        severity:
          issue.severity === "info" ? "info" : issue.severity === "warning" ? "warning" : "error",
      });
    }
    if (incomplete || data.summary?.unchanged !== selected.size)
      throw new Error("Partial Biome scan");
  });
}

export function zizmor({ root, files, findings }: ToolInput) {
  const selected = new Set(files);
  const { data } = runJson(root, root, "zizmor", [
    "--offline",
    "--format",
    "sarif",
    ...files.map((file) => `./${file}`),
  ]);
  for (const run of records(data.runs, true)) {
    for (const result of records(run.results)) {
      const location = result.locations[0].physicalLocation;
      findings.push({
        ...reportLocation(
          root,
          selected,
          location.artifactLocation.uri,
          location.region?.startLine,
        ),
        message: "Review the workflow or action against the zizmor rule.",
        rule: `zizmor/${ruleId(result.ruleId).replace(/^zizmor\//, "")}`,
        severity: result.level === "error" ? "error" : "warning",
      });
    }
  }
}

export function osv({ root, files, findings }: ToolInput, offline: boolean) {
  for (const file of files) {
    const { data, flagged } = runJson(
      root,
      root,
      "osv-scanner",
      [
        "scan",
        "source",
        "--format",
        "json",
        "--no-resolve",
        ...(offline ? ["--offline"] : []),
        "--lockfile",
        `./${file}`,
      ],
      1,
    );
    const ids = new Set<string>();
    for (const result of records(data.results, flagged)) {
      for (const pkg of records(result.packages)) {
        for (const issue of records(pkg.vulnerabilities ?? [])) ids.add(ruleId(issue.id));
      }
    }
    if (flagged && !ids.size) throw new Error("Missing advisory details");
    for (const id of ids)
      findings.push({
        file,
        message: "Review the OSV advisory and update the affected dependency.",
        rule: `osv/${id}`,
        severity: "error",
      });
  }
}
