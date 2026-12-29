import { readFileSync } from "node:fs";
import { basename } from "node:path";

import { projectPath } from "../../shared/repository/project.ts";
import type { readSettings } from "../../shared/settings.ts";
import {
  checkFile,
  checkFolder,
  checkImport,
  selectViolations,
  sourceDepth,
  type Violation,
} from "./check.ts";
import { companionParts, indexCompanions, sourceExtension } from "./companions.ts";
import type { ConventionPolicy } from "./config.ts";
import {
  codeSpecifier,
  createImportChecker,
  createImportResolver,
  isRelative,
  localCandidates,
} from "./import-paths.ts";
import { type ModuleKind, moduleKind } from "./module-kind.ts";
import { createPathIndex } from "./real-case.ts";
import { collectReferences, parseModule, type Reference } from "./references.ts";
import { matchesRule, type Rule, rules, type Severity } from "./rules.ts";
import { changedPaths, inScope, listScope, siblingFiles } from "./scope.ts";

type Options = {
  root: string;
  path: string;
  settings: ReturnType<typeof readSettings>;
  policy: ConventionPolicy;
  packageAlias?: string;
  rule?: string;
  severity?: Severity;
  changed?: boolean;
  base?: string;
  verifyFiles?: readonly string[];
  previousFacts?: ReturnType<typeof createFileFacts>;
};

export type Finding = Violation & { ref?: Reference; kind?: ModuleKind };
export type FileFacts = {
  source: string;
  program?: ReturnType<typeof parseModule>;
  references: Reference[];
  dynamic: string[];
  failure?: Violation;
};

const referenceRules = ["fixture-imports", "deep-relative-import", "relative-import"] as const;
const classificationRules = [
  "file-naming",
  "hook-naming",
  "parse-error",
  "wildcard-export",
] as const;

export function createFileFacts(root: string) {
  const cache = new Map<string, FileFacts>();
  return (file: string): FileFacts => {
    const previous = cache.get(file);
    if (previous) return previous;
    const source = readFileSync(projectPath(root, file), "utf8");
    let facts: FileFacts;
    try {
      const program = parseModule(source, file);
      facts = { program, source, ...collectReferences(program, file, source) };
    } catch (error) {
      const syntax = error as { reasonCode?: string; loc?: { line: number; column: number } };
      facts = {
        dynamic: [],
        failure: {
          column: syntax.loc ? syntax.loc.column + 1 : undefined,
          file,
          line: syntax.loc?.line,
          message: syntax.reasonCode
            ? `Cannot parse module (${syntax.reasonCode})`
            : "Cannot analyze module",
          rule: "parse-error",
          severity: rules["parse-error"].severity,
        },
        references: [],
        source,
      };
    }
    cache.set(file, facts);
    return facts;
  };
}

function scopeFiles(options: Options, index: ReturnType<typeof createPathIndex>) {
  const { root, path, changed, base, verifyFiles } = options;
  const delta = changed ? changedPaths(root, index, base) : undefined;
  const reporting = index.exact(path) ?? path;
  const specific =
    verifyFiles ??
    (delta && !delta.all && delta.removed.size === 0
      ? [...delta.existing].filter((file) => inScope(file, reporting))
      : undefined);
  const files = new Set(
    specific
      ? specific.flatMap((file) => siblingFiles(file, index))
      : listScope(root, reporting, index),
  );
  const scoped = specific
    ? specific.filter((file) => files.has(file))
    : [...files].filter((file) => inScope(file, reporting));
  return { delta, files, scoped };
}

function removedCompanion(file: string, removed: ReadonlySet<string>) {
  const companion = companionParts(file);
  if (!companion) return false;
  for (const name of [companion.stem, companion.owner]) {
    if (localCandidates(file, `./${name}`).some((candidate) => removed.has(candidate))) return true;
  }
  return false;
}

export function compareFindings(a: Finding, b: Finding) {
  return (
    a.file.localeCompare(b.file, "en") ||
    (a.line ?? 0) - (b.line ?? 0) ||
    (a.column ?? 0) - (b.column ?? 0) ||
    a.rule.localeCompare(b.rule, "en")
  );
}

export function scanConventions(options: Options) {
  const { root, policy, rule, severity, packageAlias, settings } = options;
  const index = createPathIndex(root);
  const { files, scoped, delta } = scopeFiles(options, index);
  const sourceFolders = settings.sourceFolders ?? {};
  const roots = Object.keys(sourceFolders);
  const companions = indexCompanions(files);
  const removed = delta?.removed ?? new Set<string>();
  const readFacts = options.previousFacts ?? createFileFacts(root);
  let resolver: ReturnType<typeof createImportResolver> | undefined;
  const getResolver = () => (resolver ??= createImportResolver(root));
  let pathChecker: ReturnType<typeof createImportChecker> | undefined;
  const enabled = (file: string, id: Rule) => {
    if (!matchesRule(id, rule)) return false;
    const setting = policy.resolve(file, id);
    return setting.level !== "off" && !setting.ignoredBy.length;
  };

  function checkReferences(file: string, facts: FileFacts, primary: boolean): Finding[] {
    const issues: Finding[] = [];
    const fixture = primary && enabled(file, "fixture-imports");
    const imports = enabled(file, "relative-import") || enabled(file, "deep-relative-import");
    for (const ref of facts.references) {
      const specifier = ref.specifier;
      const removedTarget =
        removed.size > 0 &&
        localCandidates(file, specifier).some((candidate) => removed.has(candidate));
      if (!primary && !removedTarget) continue;
      const findings = fixture
        ? checkImport(
            file,
            specifier,
            codeSpecifier(specifier) && !specifier.includes(":")
              ? getResolver().target(file, specifier)
              : undefined,
          )
        : [];
      if (imports && isRelative(specifier)) {
        pathChecker ??= createImportChecker(root, packageAlias, getResolver());
        const pathFindings = pathChecker(file, specifier, primary && ref.static);
        const importsRemovedTarget =
          removedTarget &&
          !getResolver().configured(file) &&
          !getResolver().repairTarget(file, specifier);
        if (importsRemovedTarget) {
          pathFindings.push({
            file,
            message: `Unresolved relative import: ${specifier}`,
            rule: "relative-import",
            severity: rules["relative-import"].severity,
          });
        }
        findings.push(...pathFindings);
      }
      issues.push(
        ...findings.map((item) => ({ ...item, column: ref.column, line: ref.line, ref })),
      );
    }
    return issues;
  }

  function inspect(file: string): Finding[] {
    const primary = !delta || delta.all || delta.existing.has(file);
    const companionImpact = !primary && removed.size > 0 && removedCompanion(file, removed);
    const importImpact = !primary && removed.size > 0 && enabled(file, "relative-import");
    if (!primary && !companionImpact && !importImpact) return [];
    const findings =
      primary && enabled(file, "source-folders") ? checkFolder(file, sourceFolders) : [];
    if (sourceDepth(file, roots) < 0 || !sourceExtension.test(file) || file.endsWith(".d.ts"))
      return findings;
    const needsKind = primary && classificationRules.some((id) => enabled(file, id));
    const needsReferences =
      importImpact || (primary && referenceRules.some((id) => enabled(file, id)));
    const facts = needsKind || needsReferences ? readFacts(file) : undefined;
    if (facts?.failure)
      return primary && enabled(file, "parse-error") ? [...findings, facts.failure] : findings;
    const program = facts?.program;
    const kind = program && needsKind ? moduleKind(program, file) : undefined;
    if (primary || companionImpact) {
      const naming = checkFile(
        file,
        files,
        kind === "component",
        kind === "hook",
        roots,
        companions,
      );
      findings.push(
        ...naming
          .filter((item) => primary || item.rule === "companion-colocation")
          .map((item) => ({ ...item, kind })),
      );
    }
    if (
      primary &&
      enabled(file, "wildcard-export") &&
      basename(file) === "index.ts" &&
      program?.body.some((item) => item.type === "ExportAllDeclaration")
    )
      findings.push({
        file,
        message: rules["wildcard-export"].description,
        rule: "wildcard-export",
        severity: "info",
      });
    if (facts && needsReferences) findings.push(...checkReferences(file, facts, primary));
    return findings;
  }

  const findings = scoped.flatMap(inspect).flatMap((finding) => {
    if (!enabled(finding.file, finding.rule)) return [];
    const { level } = policy.resolve(finding.file, finding.rule);
    return level === "off" ? [] : [{ ...finding, severity: level }];
  });
  const selected = selectViolations(findings.sort(compareFindings), severity) as Finding[];
  const selectedFiles = scoped.filter((file) => !delta || delta.all || delta.existing.has(file));
  return { files: selectedFiles, findings: selected, getResolver, index, policy, readFacts, root };
}

export type ScanResult = ReturnType<typeof scanConventions>;
