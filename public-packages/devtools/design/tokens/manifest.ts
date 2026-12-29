import { readFileSync } from "node:fs";
import { basename, dirname, isAbsolute, resolve } from "node:path";

import { parseDocument } from "yaml";

const dispositions = ["exported", "pending", "runtime", "external", "retired"] as const;
const types = [
  "color",
  "dimension",
  "duration",
  "number",
  "cubicBezier",
  "fontFamily",
  "shadow",
] as const;
const tokenPath = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;

interface Ownership {
  context: string;
  conversion?: string;
  disposition: (typeof dispositions)[number];
  family: string;
  owner: string;
  path?: string;
  property: string;
  reason: string;
  type?: (typeof types)[number];
}

interface SourceLocation {
  column?: number;
  file: string;
  line?: number;
}

interface PropertyLocation extends SourceLocation {
  property: string;
}

export interface ReferenceLocation extends PropertyLocation {
  fallback: boolean;
  from: string;
}

interface ExternalOwner {
  owner: string;
  reason: string;
}

interface Issue extends PropertyLocation {
  code: "unclassified" | "stale-mapping" | "duplicate-path" | "unresolved";
  message: string;
  path?: string;
  related?: PropertyLocation;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function propertyName(value: unknown): value is string {
  return typeof value === "string" && /^--[^\s]+$/.test(value);
}

function stringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(text);
}

function oneOf<T extends string>(choices: readonly T[], value: unknown): value is T {
  return typeof value === "string" && choices.some((choice) => choice === value);
}

function readMappingGroup(group: unknown, at: string) {
  if (!record(group)) throw new Error(`${at}: expected an ownership group.`);
  const { family, owner, disposition, context, reason, type, conversion, properties } = group;
  if (
    !text(family) ||
    !/^[a-z0-9-]+$/.test(family) ||
    !text(owner) ||
    !oneOf(dispositions, disposition) ||
    !text(context) ||
    !text(reason) ||
    !Array.isArray(properties) ||
    !properties.length
  ) {
    throw new Error(
      `${at}: expected a family, owner, disposition, context, reason and properties.`,
    );
  }
  const common = { context, disposition, family, owner, reason };
  return (properties as unknown[]).map((entry): Ownership => {
    const property = record(entry) ? entry.css : entry;
    if (!propertyName(property)) {
      throw new Error(`${at}: expected a CSS custom property starting with --.`);
    }
    if (disposition === "exported") {
      const path = record(entry) ? entry.path : `${family}.${property.slice(2)}`;
      if (!text(path) || !tokenPath.test(path) || !oneOf(types, type) || !text(conversion)) {
        throw new Error(`${at}: ${property} needs a supported token type, path and conversion.`);
      }
      return { ...common, conversion, path, property, type };
    }
    if (typeof entry !== "string" || type !== undefined || conversion !== undefined) {
      throw new Error(`${at}: ${property} may only specify export metadata when exported.`);
    }
    return { ...common, property };
  });
}

function readMappings(value: unknown, file: string) {
  if (value === undefined) return null;
  if (!Array.isArray(value)) throw new Error(`${file}: mappings must be an array.`);
  const result = new Map<string, Ownership>();

  for (const [index, group] of value.entries()) {
    const at = `${file}: mappings[${index}]`;
    for (const mapping of readMappingGroup(group, at)) {
      if (result.has(mapping.property)) {
        throw new Error(`${at}: multiple ownership entries for ${mapping.property}.`);
      }
      result.set(mapping.property, mapping);
    }
  }
  return result;
}

function readExternalReferences(value: unknown, file: string) {
  const result = new Map<string, ExternalOwner>();
  if (value === undefined) return result;
  if (!Array.isArray(value)) throw new Error(`${file}: externalReferences must be an array.`);
  for (const [index, group] of value.entries()) {
    const at = `${file}: externalReferences[${index}]`;
    if (
      !record(group) ||
      !text(group.owner) ||
      !text(group.reason) ||
      !Array.isArray(group.properties) ||
      !group.properties.length ||
      !group.properties.every(propertyName)
    ) {
      throw new Error(`${at}: expected external CSS properties, an owner and a reason.`);
    }
    for (const property of group.properties) {
      if (result.has(property)) throw new Error(`${at}: duplicate external reference ${property}.`);
      result.set(property, { owner: group.owner, reason: group.reason });
    }
  }
  return result;
}

export function readManifest(file: string) {
  const input = readFileSync(file, "utf8");
  const raw: unknown = JSON.parse(input);
  const duplicate = parseDocument(input, { prettyErrors: true }).errors.find(
    ({ code }) => code === "DUPLICATE_KEY",
  );
  if (duplicate) {
    const at = duplicate.linePos?.[0];
    throw new Error(`${file}:${at?.line ?? 1}:${at?.col ?? 1}: Duplicate JSON key.`);
  }
  if (
    !record(raw) ||
    raw.schemaVersion !== 1 ||
    !text(raw.sourceRoot) ||
    isAbsolute(raw.sourceRoot) ||
    !stringList(raw.inputs) ||
    !raw.inputs.length ||
    (raw.externalImports !== undefined && !stringList(raw.externalImports))
  ) {
    throw new Error(`${file}: expected schemaVersion 1, a relative sourceRoot and ordered inputs.`);
  }
  return {
    externalImports: new Set(raw.externalImports),
    externalReferences: readExternalReferences(raw.externalReferences, file),
    file: basename(file),
    inputs: raw.inputs,
    mappings: readMappings(raw.mappings, file),
    profile: raw.profile,
    recipes: raw.recipes,
    sourceRoot: resolve(dirname(file), raw.sourceRoot),
  };
}

function checkMappings(
  mappings: ReadonlyMap<string, Ownership>,
  properties: ReadonlyMap<string, PropertyLocation>,
  manifestFile: string,
) {
  const unclassified: string[] = [];
  const issues: Issue[] = [];
  for (const [property, location] of properties) {
    if (mappings.has(property)) continue;
    unclassified.push(property);
    issues.push({
      ...location,
      code: "unclassified",
      message: `No ownership disposition for ${property}.`,
    });
  }
  const paths = new Map<string, PropertyLocation>();
  for (const { property, path } of mappings.values()) {
    const location = properties.get(property);
    if (!location) {
      issues.push({
        code: "stale-mapping",
        file: manifestFile,
        message: `Mapped property ${property} has no declaration in the inventory.`,
        property,
      });
      continue;
    }
    if (!path) continue;
    const related = paths.get(path);
    if (related) {
      issues.push({
        ...location,
        code: "duplicate-path",
        message: `${property} and ${related.property} both map to ${path} (${related.file}:${related.line}:${related.column}).`,
        path,
        related,
      });
    } else {
      paths.set(path, location);
    }
  }
  return { issues, unclassified };
}

export function checkOwnership(
  manifest: ReturnType<typeof readManifest>,
  properties: ReadonlyMap<string, PropertyLocation>,
  outside: ReferenceLocation[],
) {
  const { mappings } = manifest;
  const { issues, unclassified } = mappings
    ? checkMappings(mappings, properties, manifest.file)
    : { issues: [], unclassified: [] };

  const unresolved: ReferenceLocation[] = [];
  const externalReferences: (ReferenceLocation & ExternalOwner)[] = [];
  for (const reference of outside) {
    const known = manifest.externalReferences.get(reference.property);
    if (known) {
      externalReferences.push({ ...reference, ...known });
      continue;
    }
    unresolved.push(reference);
    if (!reference.fallback) {
      issues.push({
        ...reference,
        code: "unresolved",
        message: `${reference.from} requires ${reference.property}, which has no local declaration or external owner.`,
      });
    }
  }
  return {
    externalReferences,
    issues,
    ownership: mappings ? [...mappings.values()] : null,
    unclassified,
    unresolved,
  };
}
