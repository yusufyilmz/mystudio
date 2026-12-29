import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

import { formatCssValue } from "./css-value.ts";
import type { AuthoredToken } from "./export.ts";
import { readManifest } from "./manifest.ts";
import { readProfile } from "./profile.ts";
import {
  jsonObject,
  pointerParts,
  propertyAt,
  readPointer,
  readTokenJson,
  requireKeys,
  requireObject,
  type TokenLocation,
} from "./token-json.ts";
import {
  mergeTokenGroups,
  readTokenGroup,
  type TokenGroup,
  type TokenType,
  validateLiteralValue,
  validateTokens,
} from "./validate.ts";

const baseSource = "base.tokens.json";
const identifier = /^[a-z][a-z0-9-]*$/;
const sourceName = /^[a-z][a-z0-9-]*\.tokens\.json$/;
const cssProperty = /^--[a-z0-9_-]+$/i;

interface AuthorGroup {
  families: string[];
  file: string;
  properties?: string[];
  source: string;
}
interface Layer extends AuthorGroup {
  pointer?: string;
}
interface Region extends AuthorGroup {
  id: string;
}
type Manifest = ReturnType<typeof readManifest>;

interface AuthoringConfig {
  directory: string;
  layers: Layer[];
  manifest: Manifest;
  path: string;
  regions: Region[];
}

function readGroups<T>(
  raw: unknown,
  at: TokenLocation,
  complete: (group: AuthorGroup, input: Record<string, unknown>, at: TokenLocation) => T,
) {
  if (!Array.isArray(raw)) throw new Error(`${at.source}#${at.pointer}: expected an array.`);
  return raw.map((entry, index) => {
    const location = { pointer: `${at.pointer}/${index}`, source: at.source };
    const input = requireObject(entry, location);
    const { families, file, properties, source } = input;
    if (
      !Array.isArray(families) ||
      !families.length ||
      !families.every((value) => typeof value === "string" && identifier.test(value)) ||
      new Set(families).size !== families.length ||
      typeof file !== "string" ||
      !file.trim() ||
      typeof source !== "string" ||
      !sourceName.test(source)
    ) {
      throw new Error(
        `${location.source}#${location.pointer}: expected unique families, a relative file, and a token source name.`,
      );
    }
    if (properties === undefined) return complete({ families, file, source }, input, location);
    if (
      !Array.isArray(properties) ||
      !properties.length ||
      !properties.every((value) => typeof value === "string" && cssProperty.test(value)) ||
      new Set(properties).size !== properties.length
    ) {
      throw new Error(
        `${location.source}#${location.pointer}/properties: expected unique CSS property names.`,
      );
    }
    return complete({ families, file, properties, source }, input, location);
  });
}

function readAuthoringConfig(configPath: string): AuthoringConfig {
  const path = realpathSync(configPath);
  const manifest = readManifest(path);
  const root = requireObject(readTokenJson(path), { pointer: "", source: path });
  const base = { directory: dirname(path), manifest, path };
  if (root.authoring === undefined) return { ...base, layers: [], regions: [] };
  const at = { pointer: "/authoring", source: path };
  const authored = requireObject(root.authoring, at);
  requireKeys(authored, ["layers", "regions"], at);
  const layers = readGroups(
    authored.layers,
    { ...at, pointer: "/authoring/layers" },
    (group, input, location) => {
      requireKeys(input, ["families", "file", "pointer", "properties", "source"], location);
      if (input.pointer !== undefined && typeof input.pointer !== "string") {
        throw new Error(`${location.source}#${location.pointer}/pointer: expected a JSON Pointer.`);
      }
      return { ...group, pointer: input.pointer };
    },
  );
  const regions = readGroups(
    authored.regions,
    { ...at, pointer: "/authoring/regions" },
    (group, input, location) => {
      requireKeys(input, ["families", "file", "id", "properties", "source"], location);
      if (typeof input.id !== "string" || !identifier.test(input.id)) {
        throw new Error(`${location.source}#${location.pointer}/id: expected a CSS region id.`);
      }
      return { ...group, id: input.id };
    },
  );
  return { ...base, layers, regions };
}

function isInside(root: string, file: string) {
  const child = relative(root, file);
  return child !== ".." && !child.startsWith(`..${sep}`) && !isAbsolute(child);
}

function localFile(
  directory: string,
  file: string,
  root: string,
  kind: "manifest directory" | "sourceRoot",
) {
  const logical = resolve(directory, file);
  const outside = () => new Error(`Token file "${file}" escapes the ${kind}.`);
  if (isAbsolute(file) || !isInside(root, logical)) throw outside();
  const physical = realpathSync(logical);
  if (!isInside(root, physical)) throw outside();
  if (!lstatSync(logical).isFile()) throw new Error(`Token file is not a regular file: ${file}.`);
  return physical;
}

type Mapping = {
  conversion: string;
  family: string;
  path: string;
  property: string;
  type: TokenType;
};

function portableMappings(manifest: Manifest) {
  const result = new Map<string, Mapping>();
  for (const row of manifest.mappings?.values() ?? []) {
    const { conversion, disposition, family, path, property, type } = row;
    if (disposition !== "exported" || !path || !type || !conversion) continue;
    if (!cssProperty.test(property)) throw new Error(`Unsupported CSS property "${property}".`);
    if (result.has(path)) throw new Error(`Multiple mappings for token path "${path}".`);
    result.set(path, { conversion, family, path, property, type });
  }
  return result;
}

function familyMappings(
  mappings: ReadonlyMap<string, Mapping>,
  group: AuthorGroup,
  at = group.file,
) {
  const available = new Map<string, Mapping>();
  for (const family of group.families) {
    const familyRows = [...mappings.values()].filter((row) => row.family === family);
    if (!familyRows.length) throw new Error(`${at}: no portable mappings for family "${family}".`);
    for (const row of familyRows) available.set(row.property, row);
  }
  const properties = group.properties ?? [...available.keys()].sort();
  return new Map(
    properties.map((property) => {
      const row = available.get(property);
      if (!row)
        throw new Error(
          `${at}: "${property}" is not a portable property in the declared families.`,
        );
      return [row.path, row];
    }),
  );
}

function normalizeAlias(
  alias: string | undefined,
  authored: unknown,
  prefix: string,
  file: string,
) {
  if (!alias || !prefix || !jsonObject(authored) || !Object.hasOwn(authored, "$ref")) return alias;
  if (!alias.startsWith(`${prefix}.`)) {
    throw new Error(`${file}: JSON Pointer alias "${alias}" escapes the selected token group.`);
  }
  return alias.slice(prefix.length + 1);
}

function authoredToken(
  type: TokenType,
  value: unknown,
  extensions: AuthoredToken["$extensions"],
): AuthoredToken {
  return {
    ...(extensions === undefined ? {} : { $extensions: extensions }),
    $type: type,
    $value: value,
  };
}

function readLayer(
  raw: unknown,
  pointer: string,
  file: string,
  expected: ReadonlyMap<string, Mapping>,
) {
  const at = { pointer, source: file };
  const prefix = pointerParts(pointer, at);
  if (pointer && !pointer.startsWith("/"))
    throw new Error(`${file}: expected a JSON Pointer beginning with /.`);
  const root = readTokenGroup(readPointer(raw, prefix, at), at);
  const entries = new Map<string, AuthoredToken>();
  const scope = prefix.join(".");

  function visit(group: TokenGroup, parent: string, inherited?: TokenType): TokenGroup {
    const effective = group.type ?? inherited;
    const children = new Map(group.children);
    children.forEach((child, name) => {
      const path = parent ? `${parent}.${name}` : name;
      if (child.kind === "group") {
        children.set(name, visit(child, path, effective));
        return;
      }
      const mapping = expected.get(path);
      if (!mapping) throw new Error(`${file}: unexpected authored token "${path}".`);
      const alias = normalizeAlias(child.alias, child.authored, scope, file);
      const type = child.type ?? effective ?? (alias ? mapping.type : undefined);
      if (type !== mapping.type)
        throw new Error(`${file}: "${path}" must declare type ${mapping.type}.`);
      const value = alias
        ? `{${alias}}`
        : validateLiteralValue(type, child.authored, propertyAt(child, "$value"));
      entries.set(path, authoredToken(type, value, child.extensions));
      children.set(name, { ...child, alias, authored: value, type });
    });
    return { ...group, children };
  }

  const group = visit(root, "");
  const missing = [...expected.keys()].filter((path) => !entries.has(path));
  if (missing.length) throw new Error(`${file}: missing authored tokens: ${missing.join(", ")}.`);
  return { entries, group };
}

function layerSources(manifest: Manifest) {
  if (manifest.profile === undefined) return undefined;
  const { axes } = readProfile(manifest.profile);
  return axes.map((axis) => axis.contexts.map((context) => `${axis.name}-${context}.tokens.json`));
}

function mergeLayer(
  previous: Map<string, AuthoredToken>,
  entries: ReadonlyMap<string, AuthoredToken>,
  source: string,
) {
  for (const [name, token] of entries) {
    if (previous.has(name)) throw new Error(`${source}: duplicate authored token "${name}".`);
    previous.set(name, token);
  }
  return previous;
}

function loadAuthoring(config: AuthoringConfig) {
  const layers = new Map<string, Map<string, AuthoredToken>>();
  const groups = new Map<string, TokenGroup>();
  const inputs = new Map<string, unknown>([[config.path, undefined]]);
  const mappings =
    config.layers.length || config.regions.length
      ? portableMappings(config.manifest)
      : new Map<string, Mapping>();
  const axes = config.layers.length ? layerSources(config.manifest) : undefined;
  const allowedSources = axes ? new Set([baseSource, ...axes.flat()]) : undefined;
  for (const layer of config.layers) {
    if (!layer.file.endsWith(".tokens.json"))
      throw new Error(`Expected an authored .tokens.json file: ${layer.file}.`);
    if (allowedSources && !allowedSources.has(layer.source))
      throw new Error(`Unknown authored source "${layer.source}".`);
    const path = localFile(config.directory, layer.file, config.directory, "manifest directory");
    if (!inputs.has(path)) inputs.set(path, readTokenJson(path));
    const { entries, group } = readLayer(
      inputs.get(path),
      layer.pointer ?? "",
      path,
      familyMappings(mappings, layer),
    );
    const previous = layers.get(layer.source) ?? new Map<string, AuthoredToken>();
    layers.set(layer.source, mergeLayer(previous, entries, layer.source));
    const earlier = groups.get(layer.source);
    groups.set(layer.source, earlier ? mergeTokenGroups(earlier, group) : group);
  }
  return { axes, groups, inputFiles: [...inputs.keys()], layers, mappings };
}

export function readAuthoringLayers(configPath: string) {
  const { inputFiles, layers } = loadAuthoring(readAuthoringConfig(configPath));
  return { inputFiles, layers };
}

function validateGroups(groups: ReadonlyMap<string, TokenGroup>, axes: string[][] | undefined) {
  const empty: TokenGroup = { children: new Map(), kind: "group", type: undefined };
  const base = groups.get(baseSource) ?? empty;
  const choices = axes ?? [[...groups.keys()].filter((source) => source !== baseSource)];
  let active = [base];
  for (const axis of choices) {
    const variants = new Set(axis.map((source) => groups.get(source) ?? empty));
    if (!variants.size) continue;
    active = active.flatMap((group) =>
      [...variants].map((variant) => mergeTokenGroups(group, variant)),
    );
  }
  for (const group of active) validateTokens(group);
}

interface Range {
  end: number;
  indent: string;
  newline: string;
  start: number;
}

function regionRange(css: string, id: string, file: string): Range {
  const markers = [
    ...css.matchAll(/^([ \t]*)\/\* dtcg:(begin|end) ([a-z][a-z0-9-]*) \*\/[ \t]*(\r?\n|$)/gm),
  ];
  const selected = markers.filter((marker) => marker[3] === id);
  const [begin, end] = selected;
  if (selected.length !== 2 || begin?.[2] !== "begin" || end?.[2] !== "end" || !begin[4]) {
    throw new Error(`${file}: region "${id}" needs exactly one ordered begin and end marker.`);
  }
  const start = begin.index + begin[0].length;
  if (markers.some((marker) => marker.index >= start && marker.index < end.index)) {
    throw new Error(`${file}: region "${id}" has overlapping or nested markers.`);
  }
  return { end: end.index, indent: begin[1] ?? "", newline: begin[4], start };
}

function renderRegion(
  css: string,
  region: Region,
  mappings: ReadonlyMap<string, Mapping>,
  tokens: ReadonlyMap<string, AuthoredToken>,
  pathsToCss: ReadonlyMap<string, string>,
) {
  const range = regionRange(css, region.id, region.file);
  const selected = [
    ...familyMappings(mappings, region, `${region.file} region "${region.id}"`).values(),
  ];
  const declarations = selected.map(({ conversion, path, property }) => {
    const value = tokens.get(path);
    if (!value) throw new Error(`${region.source}: missing managed region token "${path}".`);
    return `${range.indent}${property}: ${formatCssValue(value.$value, conversion, pathsToCss)};${range.newline}`;
  });
  return css.slice(0, range.start) + declarations.join("") + css.slice(range.end);
}

export function buildAuthoring(configPath: string) {
  const config = readAuthoringConfig(configPath);
  const { axes, groups, inputFiles, layers, mappings } = loadAuthoring(config);
  validateGroups(groups, axes);
  const files = new Map<string, string>();
  if (!config.regions.length) return { files, inputFiles, layers };
  const pathsToCss = new Map([...mappings].map(([path, row]) => [path, row.property]));
  const root = realpathSync(config.manifest.sourceRoot);
  const managed = new Set<string>();
  for (const region of config.regions) {
    if (!region.file.endsWith(".css"))
      throw new Error(`Expected a CSS file for managed region "${region.id}".`);
    const file = localFile(config.directory, region.file, root, "sourceRoot");
    const key = `${file}#${region.id}`;
    if (managed.has(key)) throw new Error(`Repeated generated region "${region.id}" in ${file}.`);
    managed.add(key);
    const tokens = layers.get(region.source);
    if (!tokens)
      throw new Error(`Unknown authored source "${region.source}" for region "${region.id}".`);
    const css = files.get(file) ?? readFileSync(file, "utf8");
    files.set(file, renderRegion(css, region, mappings, tokens, pathsToCss));
  }
  return { files, inputFiles, layers };
}

export function checkAuthoring(configPath: string) {
  const { files } = buildAuthoring(configPath);
  return [...files]
    .filter(([file, value]) => readFileSync(file, "utf8") !== value)
    .map(([file]) => file);
}
