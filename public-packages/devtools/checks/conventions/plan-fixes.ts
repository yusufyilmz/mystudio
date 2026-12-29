import { lstatSync, readFileSync } from "node:fs";
import { basename, dirname, extname } from "node:path";

import { projectPath } from "../../shared/repository/project.ts";
import { hookName } from "./check.ts";
import { indexCompanions, sourceExtension } from "./companions.ts";
import { codeSpecifier, isRelative, localCandidates } from "./import-paths.ts";
import type { Reference } from "./references.ts";
import { type Rule, rules } from "./rules.ts";
import type { Finding, ScanResult } from "./scan.ts";
import { isConventionConfig, listScope } from "./scope.ts";

type Move = { from: string; to: string };
type Edit = {
  file: string;
  start: number;
  end: number;
  before: string;
  after: string;
  value: string;
  target: string;
};
type Blocked = { file: string; rule: Rule; reason: string };
type Group = { issue: Finding; moves: Map<string, string>; reason?: string };

export type SnapshotFile = { bytes: Buffer; mode: number };
export type FixPlan = {
  moves: Move[];
  edits: Edit[];
  blocked: Blocked[];
  notes: string[];
  inputs: Map<string, SnapshotFile>;
  controls: Map<string, Buffer | undefined>;
};

function stem(name: string) {
  return basename(name).slice(0, -extname(name).length);
}

function words(value: string) {
  return value
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .split(/[-_]+/)
    .filter(Boolean);
}

function pascal(parts: string[]) {
  return parts.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("");
}

function renamed(issue: Finding, name: string) {
  const ext = extname(name);
  if (issue.rule === "fixture-naming")
    return name.replace(/\.(?:fixture|examples)\./, ".fixtures.");
  if (issue.rule === "companion-basename" && issue.suggestion) return issue.suggestion;
  if (issue.rule === "companion-naming") {
    const compact = name.replace(/\.(?:ts|tsx|js|jsx|mts|cts)(?=\.(?:test|spec)\.)/, "");
    const [owner = "", ...suffix] = compact.split(".");
    const base =
      hookName.test(owner) || /^[A-Z][A-Za-z0-9]*$/.test(owner)
        ? owner
        : words(owner).join("-").toLowerCase();
    return [base, ...suffix].join(".");
  }
  if (issue.rule === "hook-naming") {
    const parts = words(stem(name));
    if (parts[0]?.toLowerCase() === "use" && parts.length > 1)
      return `use${pascal(parts.slice(1))}${ext}`;
  }
  if (issue.rule === "file-naming") {
    if (issue.suggestion) return issue.suggestion;
    if (issue.kind)
      return (
        (issue.kind === "component"
          ? pascal(words(stem(name)))
          : words(stem(name)).join("-").toLowerCase()) + ext
      );
  }
  return name;
}

function sibling(file: string, name: string) {
  return dirname(file) === "." ? name : `${dirname(file)}/${name}`;
}

function makeGroups(issues: Finding[], files: string[]) {
  const groups = new Map<string, Group>();
  const companions = indexCompanions(files);
  const renameIssues = new Map<string, Finding[]>();
  const order: Rule[] = ["companion-basename", "companion-naming", "fixture-naming"];
  for (const issue of issues) {
    if (issue.severity === "info" || rules[issue.rule].fix !== "rename") continue;
    const values = renameIssues.get(issue.file) ?? [];
    values.push(issue);
    renameIssues.set(issue.file, values);
  }
  for (const [file, findings] of renameIssues) {
    const issue = findings[0];
    if (!issue) continue;
    const name = findings
      .sort((a, b) => order.indexOf(a.rule) - order.indexOf(b.rule))
      .reduce((current, finding) => renamed(finding, current), basename(file));
    if (name !== basename(file))
      groups.set(file, { issue, moves: new Map([[file, sibling(file, name)]]) });
    else groups.set(file, { issue, moves: new Map(), reason: "Review the filename manually" });
  }
  for (const [file, group] of groups) {
    const destination = group.moves.get(file);
    if (!destination) continue;
    const oldName = stem(file);
    for (const dependent of companions.dependents(file)) {
      if (companions.owners(dependent).length > 1) {
        group.reason = `Ambiguous companion owner for ${dependent}`;
        continue;
      }
      const independent = groups.get(dependent);
      const old = basename(dependent);
      const suffix = old.slice(old.startsWith(`${oldName}.`) ? oldName.length : old.indexOf("."));
      const other = independent?.moves.get(dependent);
      const edits = renameIssues.get(dependent);
      const dependentName = (edits ?? [])
        .filter(({ rule }) => rule !== "companion-basename")
        .reduce((name, finding) => renamed(finding, name), stem(destination) + suffix);
      group.moves.set(dependent, sibling(dependent, dependentName));
      if (other || independent?.reason) groups.delete(dependent);
    }
  }
  return [...groups.values()];
}

function checkDestinations(groups: Group[], index: ScanResult["index"]) {
  const claimed = new Map<string, Group[]>();
  for (const group of groups) {
    for (const [from, to] of group.moves) {
      const key = to.toLowerCase();
      const others = claimed.get(key) ?? [];
      others.push(group);
      claimed.set(key, others);
      if (
        index.exact(from) !== from ||
        index
          .entries(dirname(to))
          .some(
            (entry) =>
              entry.name !== basename(from) &&
              entry.name.toLowerCase() === basename(to).toLowerCase(),
          )
      )
        group.reason = `Destination collision or missing source at ${to}`;
    }
  }
  for (const groups of claimed.values()) {
    if (groups.length > 1)
      for (const group of groups) group.reason = "Destination collision between proposed moves";
  }
}

function referenceEdit(ref: Reference, source: string, value: string, target: string): Edit {
  const encoded = JSON.stringify(value);
  let quoted = encoded;
  const contents = encoded.slice(1, -1).replaceAll('\\"', '"');
  if (ref.quote === "'") quoted = `'${contents.replaceAll("'", "\\'")}'`;
  if (ref.quote === "`") {
    const interpolation = "${";
    const safe = contents
      .replaceAll(ref.quote, `\\${ref.quote}`)
      .replaceAll(interpolation, `\\${interpolation}`);
    quoted = ref.quote + safe + ref.quote;
  }
  return {
    after: quoted,
    before: source.slice(ref.start, ref.end),
    end: ref.end,
    file: ref.file,
    start: ref.start,
    target,
    value,
  };
}

function relativeReplacement(ref: Reference, from: string, to: string) {
  const separator = ref.specifier.lastIndexOf("/");
  const leaf = ref.specifier.slice(separator + 1);
  const oldName = stem(from);
  const lower = leaf.toLowerCase();
  const before = oldName.toLowerCase();
  if (lower !== before && !lower.startsWith(`${before}.`)) return undefined;
  return ref.specifier.slice(0, separator + 1) + stem(to) + leaf.slice(oldName.length);
}

function pathMention(name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`[/\\\\'"\x60]${escaped}(?=$|[./?#'"\x60])`);
}

export function readControl(root: string, file: string) {
  const path = projectPath(root, file);
  return lstatSync(path, { throwIfNoEntry: false })?.isFile() ? readFileSync(path) : undefined;
}

export function readSnapshot(root: string, file: string): SnapshotFile {
  const path = projectPath(root, file);
  const info = lstatSync(path);
  if (!info.isFile()) throw new Error(`Expected a regular file at ${file}`);
  return { bytes: readFileSync(path), mode: info.mode & 0o7777 };
}

export function planFixes(scan: ScanResult, manifests: string[] = []): FixPlan {
  const { root, index, findings, readFacts, getResolver, policy } = scan;
  const rename = findings.some(
    (issue) => issue.severity !== "info" && rules[issue.rule].fix === "rename",
  );
  const needsControls =
    rename ||
    findings.some(({ rule, severity }) => severity !== "info" && rules[rule].fix === "specifier");
  const list = rename ? [...new Set(listScope(root, ".", index))] : [];
  const configFiles = rename ? list : needsControls ? listScope(root, ".", index) : [];
  const plan: FixPlan = {
    blocked: [],
    controls: new Map(
      [
        ...new Set([
          "repo-cli.json",
          "pnpm-workspace.yaml",
          "package.json",
          ...manifests,
          ...configFiles.filter(isConventionConfig),
        ]),
      ].map((file) => [file, readControl(root, file)]),
    ),
    edits: [],
    inputs: new Map(),
    moves: [],
    notes: [],
  };
  const groups = makeGroups(findings, list);
  checkDestinations(groups, index);
  function checkIgnore(group: Group, ...files: string[]) {
    for (const file of files) {
      const ignored = policy.ignores(file, group.issue.rule)[0];
      if (ignored)
        group.reason ??= `Required change to ${file} matches ${ignored.scope} ignore ${ignored.pattern} (base ${ignored.base})`;
    }
  }
  for (const group of groups) for (const [from, to] of group.moves) checkIgnore(group, from, to);
  const moving = new Map<string, { to: string; group: Group; mention: RegExp }>();
  for (const group of groups)
    for (const [from, to] of group.moves)
      moving.set(from, { group, mention: pathMention(stem(from)), to });

  const candidateGroups = (file: string, specifier: string) =>
    localCandidates(file, specifier).flatMap((file) => moving.get(index.exact(file) ?? file) ?? []);
  const edits: { edit: Edit; group: Group }[] = [];
  for (const file of list) {
    if (!moving.size) break;
    if (!/\.(?:[cm]?[jt]sx?|jsonc?|ya?ml|css|mdx?|html)$/.test(file)) continue;
    if (!/\.[cm]?[jt]sx?$/.test(file)) {
      const text = readFileSync(projectPath(root, file), "utf8");
      for (const { group, mention } of moving.values()) {
        if (!mention.test(text)) continue;
        if (/\.mdx?$/.test(file)) plan.notes.push(`Review documentation reference in ${file}`);
        else group.reason ??= `Review configuration or asset reference in ${file}`;
      }
      continue;
    }

    const facts = readFacts(file);
    for (const { group, mention } of moving.values()) {
      if (facts.failure && mention.test(facts.source))
        group.reason ??= `Cannot analyze references in ${file}`;
      if (facts.dynamic.some((fragment) => mention.test(fragment)))
        group.reason ??= `Review dynamic reference in ${file}`;
    }
    for (const ref of facts.references) {
      const specifier = ref.specifier;
      if (!codeSpecifier(specifier)) {
        const bare = specifier.split(/[?#]/)[0] ?? "";
        for (const { group } of candidateGroups(file, bare))
          group.reason ??= `Review loader reference in ${file}`;
        continue;
      }
      // A configured alias may resolve a differently named public path to one of the files.
      if (isRelative(specifier) && !candidateGroups(file, specifier).length) continue;
      const rawTarget = getResolver().repairTarget(file, specifier);
      const target = rawTarget && (index.exact(rawTarget) ?? rawTarget);
      const move = target ? moving.get(target) : undefined;
      if (!target || !move) {
        if (!target)
          for (const { group } of candidateGroups(file, specifier))
            group.reason ??= `Cannot prove the target of an import in ${file}`;
        continue;
      }
      const { group, to } = move;
      checkIgnore(group, file);
      if (group.reason) continue;
      const value = isRelative(specifier) ? relativeReplacement(ref, target, to) : undefined;
      if (
        !value ||
        localCandidates(file, value).some(
          (candidate) =>
            candidate !== to &&
            index.exact(candidate) !== undefined &&
            index.exact(candidate) !== target,
        )
      ) {
        group.reason = `Cannot safely update a module reference in ${file}`;
        continue;
      }
      edits.push({ edit: referenceEdit(ref, facts.source, value, to), group });
    }
  }

  for (const group of groups) {
    if (group.reason)
      plan.blocked.push({ file: group.issue.file, reason: group.reason, rule: group.issue.rule });
    else for (const [from, to] of group.moves) plan.moves.push({ from, to });
  }
  plan.edits = edits.filter(({ group }) => !group.reason).map(({ edit }) => edit);
  for (const { ref, replacement, severity, rule, file } of findings) {
    if (!ref || !replacement || severity === "info" || rules[rule].fix !== "specifier") continue;
    const target = getResolver().target(file, replacement);
    if (
      !target ||
      moving.has(target) ||
      plan.edits.some((edit) => edit.file === file && edit.start === ref.start)
    )
      continue;
    plan.edits.push(referenceEdit(ref, readFacts(file).source, replacement, target));
  }
  plan.moves.sort((a, b) => a.from.localeCompare(b.from, "en"));
  plan.edits.sort((a, b) => a.file.localeCompare(b.file, "en") || b.start - a.start);
  const touched = new Set([
    ...plan.moves.map(({ from }) => from),
    ...plan.edits.map(({ file }) => file),
  ]);
  for (const file of touched) {
    const input = readSnapshot(root, file);
    if (sourceExtension.test(file) && readFacts(file).source !== input.bytes.toString("utf8"))
      throw new Error(`Source changed while planning: ${file}`);
    if (readFacts(file).failure) throw new Error(`Cannot safely edit unparsed file: ${file}`);
    plan.inputs.set(file, input);
  }
  return plan;
}

export function validateControls(root: string, plan: FixPlan) {
  for (const [file, expected] of plan.controls) {
    const current = readControl(root, file);
    if (expected ? !current?.equals(expected) : current !== undefined)
      throw new Error(`Configuration changed while planning: ${file}`);
  }
}
