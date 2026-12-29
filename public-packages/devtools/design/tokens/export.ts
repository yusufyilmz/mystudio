import { dirname, resolve } from "node:path";

import { auditTokens, type TokenDeclaration } from "./audit.ts";
import { readAuthoringLayers } from "./authoring.ts";
import { convertValue } from "./convert.ts";
import { readManifest } from "./manifest.ts";
import { type Profile, readProfile, type ScopeRule } from "./profile.ts";
import { semanticResolver, semanticResolverFile } from "./semantic.ts";
import type { TokenType } from "./validate.ts";

export interface AuthoredToken {
  $extensions?: Record<string, unknown>;
  $type: TokenType;
  $value: unknown;
}

export interface ExportPlacement {
  conversion: string;
  declaration: TokenDeclaration;
  path: string;
  rule: ScopeRule;
  source: string;
  token: AuthoredToken;
}

export function tokenDocument(entries: ReadonlyMap<string, AuthoredToken>) {
  const document: Record<string, unknown> = Object.create(null);
  for (const [path, token] of [...entries].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const names = path.split(".");
    const last = names.pop();
    if (!last) throw new Error("Token path is empty.");
    let group = document;
    for (const name of names) {
      const current = group[name];
      if (current && Object.hasOwn(current as object, "$value")) {
        throw new Error(`Token path ${path} conflicts with the group ${name}.`);
      }
      group[name] ??= Object.create(null);
      group = group[name] as Record<string, unknown>;
    }
    if (Object.hasOwn(group, last))
      throw new Error(`Token path ${path} already exists as a group.`);
    group[last] = token;
  }
  return document;
}

function sourceName(axis?: string, context?: string) {
  return axis ? `${axis}-${context}.tokens.json` : "base.tokens.json";
}

function sourceEntries(rule: ScopeRule, value: string): [string, string][] {
  if (!rule.split) return [[sourceName(rule.axis, rule.context), value]];
  const branches = /^light-dark\(\s*(var\([^()]+\))\s*,\s*(var\([^()]+\))\s*\)$/i.exec(
    value.trim(),
  );
  if (!branches?.[1] || !branches[2])
    throw new Error(`Expected light and dark CSS aliases in "${value}".`);
  return [
    [sourceName(rule.axis, "light"), branches[1]],
    [sourceName(rule.axis, "dark"), branches[2]],
  ];
}

function scopeKey(scope: readonly string[]) {
  return scope.map((part) => part.trim().replace(/\s+/g, " ")).join("\0");
}

type AuditReport = ReturnType<typeof auditTokens>;

function extractPlacements(
  audit: AuditReport,
  profile: Profile,
  layers: ReturnType<typeof readAuthoringLayers>["layers"],
) {
  const ownership = audit.ownership?.filter((entry) => entry.disposition === "exported");
  if (!ownership?.length) throw new Error("Manifest has no export mappings.");
  if (audit.issues.length)
    throw new Error(
      audit.issues.map((issue) => `${issue.file}:${issue.line ?? 1}: ${issue.message}`).join("\n"),
    );
  const mappings = new Map(ownership.map((entry) => [entry.property, entry]));
  const aliases = new Map(ownership.map(({ property, path }) => [property, String(path)]));
  const rules = new Map<string, ScopeRule>();
  for (const rule of profile.rules) {
    const key = `${rule.group}\0${scopeKey(rule.scope)}`;
    if (rules.has(key))
      throw new Error(`Ambiguous export scope for ${rule.group}: ${rule.scope.join(" / ")}.`);
    rules.set(key, rule);
  }
  const placements: ExportPlacement[] = [];
  for (const declaration of audit.declarations) {
    const mapping = mappings.get(declaration.property);
    if (
      !mapping?.path ||
      !mapping.type ||
      !mapping.conversion ||
      declaration.file !== mapping.owner
    )
      continue;
    const rule = rules.get(`${mapping.context}\0${scopeKey(declaration.ancestry)}`);
    if (!rule) continue;
    try {
      for (const [source, value] of sourceEntries(rule, declaration.value)) {
        const token = layers.get(source)?.get(mapping.path) ?? {
          $type: mapping.type,
          $value: convertValue(value, mapping.type, mapping.conversion, aliases),
        };
        placements.push({
          conversion: mapping.conversion,
          declaration,
          path: mapping.path,
          rule,
          source,
          token,
        });
      }
    } catch (error) {
      throw new Error(
        `${declaration.file}:${declaration.line}: ${mapping.path}: ${(error as Error).message}`,
        { cause: error },
      );
    }
  }
  return { ownership, placements };
}

function checkCoverage(
  ownership: NonNullable<AuditReport["ownership"]>,
  sources: ReadonlyMap<string, Map<string, AuthoredToken>>,
  profile: Profile,
) {
  for (const { path, context } of ownership) {
    if (!path || sources.get("base.tokens.json")?.has(path)) continue;
    const axis = profile.axes.find(({ name }) =>
      profile.rules.some((rule) => rule.group === context && rule.axis === name),
    );
    if (!axis) throw new Error(`${path}: missing a matching base declaration.`);
    for (const value of axis.contexts) {
      if (!sources.get(sourceName(axis.name, value))?.has(path)) {
        throw new Error(`${path}: missing a matching declaration for ${axis.name}=${value}.`);
      }
    }
  }
}

function json(data: unknown) {
  return `${JSON.stringify(data, null, 2)}\n`;
}

export function buildExport(configFile: string) {
  const config = resolve(configFile);
  const profile = readProfile(readManifest(config).profile);
  const audit = auditTokens(config);
  const authored = readAuthoringLayers(config);
  const { ownership, placements } = extractPlacements(audit, profile, authored.layers);
  const sources = new Map<string, Map<string, AuthoredToken>>([[sourceName(), new Map()]]);
  const modifiers = Object.fromEntries(
    profile.axes.map(({ name, contexts, default: fallback }) => [
      name,
      {
        contexts: Object.fromEntries(
          contexts.map((context) => {
            const file = sourceName(name, context);
            if (sources.has(file)) throw new Error(`Multiple contexts write ${file}.`);
            sources.set(file, new Map());
            return [context, [{ $ref: `./${file}` }]];
          }),
        ),
        default: fallback,
      },
    ]),
  );
  for (const { path, source, token } of placements) sources.get(source)?.set(path, token);
  for (const [file, entries] of authored.layers) {
    const source = sources.get(file);
    if (!source) throw new Error(`Unknown generated document ${file} for authored tokens.`);
    for (const [path, token] of entries) source.set(path, token);
  }
  checkCoverage(ownership, sources, profile);
  const resolver = `${profile.name}.resolver.json`;
  const files = new Map<string, string>();
  files.set(
    resolver,
    json({
      $schema: "https://www.designtokens.org/schemas/2025.10/resolver.json",
      modifiers,
      resolutionOrder: [
        { $ref: "#/sets/base" },
        ...profile.axes.map(({ name }) => ({ $ref: `#/modifiers/${name}` })),
      ],
      sets: { base: { sources: [{ $ref: `./${sourceName()}` }] } },
      version: "2025.10",
    }),
  );
  for (const [file, entries] of sources) files.set(file, json(tokenDocument(entries)));
  if (profile.semantic !== undefined) {
    if (files.has(semanticResolverFile)) throw new Error("Duplicate themes resolver name.");
    files.set(semanticResolverFile, json(semanticResolver(profile.semantic, audit.declarations)));
  }
  const inputFiles = [
    ...authored.inputFiles,
    ...audit.files.map((file) => resolve(dirname(config), file)),
  ];
  return { files, inputFiles, ownership, placements, profile, resolver };
}
