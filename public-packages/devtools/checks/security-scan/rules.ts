import { basename } from "node:path";

import { isMap, isScalar, LineCounter, parseDocument } from "yaml";

import { hasObviousSecret } from "../../shared/secret-scan.ts";
import type { SecuritySettings } from "../../shared/settings.ts";
import { checkManifestPolicy } from "./policy.ts";

export type Finding = {
  file: string;
  line?: number;
  rule: string;
  severity: "error" | "warning" | "info";
  message: string;
};

function packageRules(file: string, text: string, findings: Finding[], policy: SecuritySettings) {
  const pkg = JSON.parse(text);
  if (!pkg || typeof pkg !== "object" || Array.isArray(pkg)) throw new Error("Invalid manifest");
  checkManifestPolicy(file, pkg, policy, findings);
  if (pkg.private === true) return;
  if (
    !Array.isArray(pkg.files) ||
    pkg.files.some((path: string) => ["*", "**", "**/*", "."].includes(path))
  ) {
    findings.push({
      file,
      message: "Limit npm contents with a files allowlist or mark the package private.",
      rule: "publish-files",
      severity: "warning",
    });
  }
  if (["preinstall", "install", "postinstall"].some((key) => pkg.scripts?.[key])) {
    findings.push({
      file,
      message: "Review scripts that run on a consumer's machine during installation.",
      rule: "install-script",
      severity: "warning",
    });
  }
  if (/^http:/i.test(pkg.publishConfig?.registry)) {
    findings.push({
      file,
      message: "Publish only to an HTTPS registry.",
      rule: "publish-registry",
      severity: "error",
    });
  }
}

function workflowRules(file: string, text: string, findings: Finding[]) {
  const lineCounter = new LineCounter();
  const doc = parseDocument(text, { lineCounter, logLevel: "silent" });
  if (doc.errors.length || !isMap(doc.contents)) throw new Error("Invalid workflow");
  const jobs = doc.get("jobs", true);
  const owners = [doc.contents, ...(isMap(jobs) ? jobs.items.map((item) => item.value) : [])];
  for (const owner of owners) {
    if (!isMap(owner)) continue;
    const permissions = owner.get("permissions", true);
    if (!isScalar(permissions) || permissions.value !== "write-all") continue;
    findings.push({
      file,
      line: lineCounter.linePos(permissions.range![0]).line,
      message: "Grant only the workflow or job permissions it needs.",
      rule: "workflow-write-all",
      severity: "error",
    });
  }
}

function npmRule(line: string) {
  if (/^\s*[#;]/.test(line)) return;
  if (/^\s*strict-ssl\s*=\s*false\b/i.test(line)) {
    return { message: "Enable TLS certificate verification.", rule: "npm-tls" };
  }
  const value = /^\s*(?:\/\/[^=]+:)?(?:_authToken|_auth|_password)\s*=\s*(.*)$/i
    .exec(line)?.[1]
    ?.trim();
  if (value && !/^["']?\$\{[\w-]+\}["']?$/.test(value)) {
    return { message: "Use an environment variable for npm credentials.", rule: "npm-credential" };
  }
  return undefined;
}

export function inspectFile(
  file: string,
  text: string,
  findings: Finding[],
  policy: SecuritySettings,
) {
  const name = basename(file);
  if (/^\.env(?:\.production|(?:\..+)?\.local)?$/i.test(name)) {
    findings.push({
      file,
      message: "Keep real environment values out of Git. Commit a placeholder example instead.",
      rule: "env-file",
      severity: "warning",
    });
  }
  const npm = name === ".npmrc";
  if (npm || hasObviousSecret(text)) {
    for (const [index, line] of text.split(/\r?\n/).entries()) {
      if (hasObviousSecret(line)) {
        findings.push({
          file,
          line: index + 1,
          message: "Remove the credential and rotate it if exposed.",
          rule: "possible-secret",
          severity: "error",
        });
      } else if (npm) {
        const match = npmRule(line);
        if (match) findings.push({ file, line: index + 1, severity: "error", ...match });
      }
    }
  }
  if (name === "package.json") packageRules(file, text, findings, policy);
  if (/^\.github\/workflows\/[^/]+\.ya?ml$/.test(file)) workflowRules(file, text, findings);
}
