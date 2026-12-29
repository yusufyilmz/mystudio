import { realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

import {
  decodeLocalPart,
  type JsonObject,
  pointerParts,
  propertyAt,
  readPointer,
  readTokenJson,
  requireKeys,
  requireObject,
  type TokenLocation,
  tokenError,
} from "./token-json.ts";
import {
  mergeTokenGroups,
  type ResolvedToken,
  readTokenGroup,
  type TokenGroup,
  validateTokens,
} from "./validate.ts";

export type TokenContext = Record<string, string>;
export type { ResolvedToken } from "./validate.ts";
export interface ResolvedContext {
  context: TokenContext;
  tokens: ReadonlyMap<string, ResolvedToken>;
}

interface ResolverSet {
  kind: "set";
  name: string;
  sources: TokenGroup[];
}
interface ResolverModifier extends TokenLocation {
  contexts: Map<string, TokenGroup[]>;
  defaultValue?: string;
  kind: "modifier";
  name: string;
}
type ResolverStep = ResolverSet | ResolverModifier;

interface LocalDocuments {
  active: Set<string>;
  documents: Map<string, unknown>;
  onSource?: (source: string) => void;
  root: string;
  sources: Map<string, TokenGroup[]>;
}

const version = "2025.10";
const documentKeys = [
  "$schema",
  "$extensions",
  "version",
  "name",
  "description",
  "sets",
  "modifiers",
  "resolutionOrder",
];
const setKeys = ["sources", "description", "$extensions"];
const modifierKeys = ["contexts", "default", "description", "$extensions"];

function within(root: string, file: string) {
  const path = relative(root, file);
  return path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

function localFile(file: string, root: string, at: TokenLocation) {
  const physical = realFile(file, at);
  if (!within(root, physical)) tokenError(at, `Reference "${file}" escapes the token input root.`);
  return physical;
}

function realFile(file: string, at: TokenLocation) {
  try {
    const path = realpathSync(file);
    if (!statSync(path).isFile()) tokenError(at, `Expected a regular file at "${file}".`);
    return path;
  } catch {
    return tokenError(at, `Unable to read local token document "${file}".`);
  }
}

function readDocument(input: LocalDocuments, source: string) {
  if (!input.documents.has(source)) {
    input.documents.set(source, readTokenJson(source));
    input.onSource?.(source);
  }
  return input.documents.get(source);
}

function readString(value: unknown, at: TokenLocation) {
  if (typeof value !== "string" || value.trim() === "")
    tokenError(at, "Expected a nonempty string.");
  return value;
}

function referenceTarget(raw: JsonObject, at: TokenLocation, input: LocalDocuments) {
  requireKeys(raw, ["$ref"], at);
  const referenceAt = propertyAt(at, "$ref");
  const reference = readString(raw.$ref, referenceAt);
  const split = reference.indexOf("#");
  const path = decodeLocalPart(split < 0 ? reference : reference.slice(0, split), referenceAt);
  const parts = pointerParts(split < 0 ? "" : reference.slice(split + 1), referenceAt);
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || isAbsolute(path) || /[?\\\0]/.test(path)) {
    tokenError(referenceAt, "Only relative local file references and JSON Pointers are supported.");
  }
  const file = path ? resolve(dirname(at.source), path) : at.source;
  if (!within(input.root, file))
    tokenError(referenceAt, `Reference "${path}" escapes the token input root.`);
  const source = file === at.source ? at.source : localFile(file, input.root, referenceAt);
  const target = parts.reduce(propertyAt, { pointer: "", source });
  // A pointer into its own containing object would include the reference again.
  if (
    source === at.source &&
    (at.pointer === target.pointer || at.pointer.startsWith(`${target.pointer}/`))
  ) {
    tokenError(referenceAt, `Circular source reference to "${reference}".`);
  }
  return {
    at: target,
    parts,
    value: readPointer(readDocument(input, source), parts, referenceAt),
  };
}

function readResolverMetadata(raw: JsonObject, at: TokenLocation) {
  for (const property of ["name", "description", "$schema"]) {
    if (Object.hasOwn(raw, property) && typeof raw[property] !== "string") {
      tokenError(propertyAt(at, property), "Expected a string.");
    }
  }
  if (Object.hasOwn(raw, "$extensions"))
    requireObject(raw.$extensions, propertyAt(at, "$extensions"));
}

function readSource(raw: unknown, at: TokenLocation, input: LocalDocuments): TokenGroup[] {
  const node = requireObject(raw, at);
  if (!Object.hasOwn(node, "$ref")) return [readTokenGroup(node, at)];

  const target = referenceTarget(node, at, input);
  const [section, name] = target.parts;
  const referenceAt = propertyAt(at, "$ref");
  if (section === "modifiers" || section === "resolutionOrder") {
    tokenError(referenceAt, "Token sources cannot reference modifiers or resolutionOrder.");
  }
  const key = `${target.at.source}#${target.at.pointer}`;
  if (input.active.has(key)) tokenError(referenceAt, `Circular source reference to "${key}".`);
  const cached = input.sources.get(key);
  if (cached) return cached;
  input.active.add(key);
  const result =
    section === "sets" && name && target.parts.length === 2
      ? readSet(requireObject(target.value, target.at), name, target.at, input).sources
      : readSource(target.value, target.at, input);
  input.active.delete(key);
  input.sources.set(key, result);
  return result;
}

function readSources(value: unknown, at: TokenLocation, input: LocalDocuments) {
  if (!Array.isArray(value)) tokenError(at, "Expected a list of token sources.");
  return value.flatMap((source, index) => readSource(source, propertyAt(at, index), input));
}

function readSet(
  raw: JsonObject,
  name: string,
  at: TokenLocation,
  input: LocalDocuments,
): ResolverSet {
  requireKeys(raw, setKeys, at);
  readResolverMetadata(raw, at);
  const sources = readSources(raw.sources, propertyAt(at, "sources"), input);
  return { kind: "set", name, sources };
}

function readModifier(
  raw: JsonObject,
  name: string,
  at: TokenLocation,
  input: LocalDocuments,
): ResolverModifier {
  requireKeys(raw, modifierKeys, at);
  readResolverMetadata(raw, at);
  const contextsAt = propertyAt(at, "contexts");
  const entries = Object.entries(requireObject(raw.contexts, contextsAt));
  if (!entries.length) tokenError(contextsAt, "Expected at least one context.");
  if (raw.default !== undefined && !entries.some(([context]) => context === raw.default)) {
    tokenError(propertyAt(at, "default"), `Invalid default context "${String(raw.default)}".`);
  }
  const contexts = new Map(
    entries.map(([context, sources]) => [
      readString(context, propertyAt(contextsAt, context)),
      readSources(sources, propertyAt(contextsAt, context), input),
    ]),
  );
  return {
    ...at,
    contexts,
    kind: "modifier",
    name,
    ...(typeof raw.default === "string" ? { defaultValue: raw.default } : {}),
  };
}

function readStep(raw: unknown, at: TokenLocation, input: LocalDocuments): ResolverStep {
  const node = requireObject(raw, at);
  if (!Object.hasOwn(node, "$ref")) {
    const { name: nameField, type, ...data } = node;
    const name = readString(nameField, propertyAt(at, "name"));
    if (type === "set") return readSet(data, name, at, input);
    if (type === "modifier") return readModifier(data, name, at, input);
    return tokenError(propertyAt(at, "type"), 'Expected "set" or "modifier".');
  }
  const target = referenceTarget(node, at, input);
  const [section, name] = target.parts;
  if (!name || target.parts.length !== 2 || (section !== "sets" && section !== "modifiers")) {
    tokenError(
      propertyAt(at, "$ref"),
      "Resolution order references must identify a named set or modifier.",
    );
  }
  const data = requireObject(target.value, target.at);
  return section === "sets"
    ? readSet(data, name, target.at, input)
    : readModifier(data, name, target.at, input);
}

function readResolver(at: TokenLocation, input: LocalDocuments) {
  const document = requireObject(readDocument(input, at.source), at);
  requireKeys(document, documentKeys, at);
  readResolverMetadata(document, at);
  if (document.version !== version)
    tokenError(propertyAt(at, "version"), `Expected resolver version ${version}.`);
  for (const section of ["sets", "modifiers"]) {
    if (Object.hasOwn(document, section)) requireObject(document[section], propertyAt(at, section));
  }
  const orderAt = propertyAt(at, "resolutionOrder");
  if (!Array.isArray(document.resolutionOrder) || !document.resolutionOrder.length) {
    tokenError(orderAt, "Expected a nonempty resolution order.");
  }
  const steps = document.resolutionOrder.map((step, index) =>
    readStep(step, propertyAt(orderAt, index), input),
  );
  const names = new Set<string>();
  for (const [index, step] of steps.entries()) {
    if (names.has(step.name))
      tokenError(propertyAt(orderAt, index), `Duplicate resolution step "${step.name}".`);
    names.add(step.name);
  }
  return steps;
}

function selectContext(modifiers: ResolverModifier[], selection: TokenContext, at: TokenLocation) {
  const properties = new Map(modifiers.map((modifier) => [modifier.name, modifier]));
  for (const [name, selected] of Object.entries(selection)) {
    const modifier = properties.get(name);
    if (!modifier) tokenError(at, `Unknown modifier "${name}".`);
    if (!modifier.contexts.has(selected)) {
      tokenError(
        propertyAt(modifier, "contexts"),
        `Modifier "${name}" has no context "${selected}".`,
      );
    }
  }
  return Object.fromEntries(
    modifiers.map((modifier) => {
      const name = modifier.name;
      const selected = Object.hasOwn(selection, name) ? selection[name] : modifier.defaultValue;
      if (selected === undefined)
        tokenError(propertyAt(modifier, "contexts"), `A context is required for "${name}".`);
      return [name, selected];
    }),
  );
}

function contextMatrix(modifiers: ResolverModifier[]) {
  let matrix: TokenContext[] = [{}];
  for (const { name, contexts } of modifiers) {
    matrix = matrix.flatMap((row) =>
      [...contexts.keys()].map((value) => ({ ...row, [name]: value })),
    );
  }
  return matrix;
}

function evaluate(steps: ResolverStep[], context: TokenContext): ResolvedContext {
  let merged: TokenGroup = { children: new Map(), kind: "group", type: undefined };
  for (const step of steps) {
    const sources =
      step.kind === "set" ? step.sources : (step.contexts.get(context[step.name] ?? "") ?? []);
    for (const source of sources) merged = mergeTokenGroups(merged, source);
  }
  return { context, tokens: validateTokens(merged) };
}

export function resolveTokens(
  input: string,
  context?: TokenContext,
  options: { root?: string; onSource?: (source: string) => void } = {},
): ResolvedContext[] {
  const file = resolve(input);
  const origin = { pointer: "", source: file };
  const declaredRoot = resolve(options.root ?? dirname(file));
  const root = realpathSync(declaredRoot);
  if (!within(declaredRoot, file) && !within(root, file)) {
    tokenError(origin, "Input escapes the token input root.");
  }
  const source = localFile(file, root, origin);
  const at = { pointer: "", source };
  const steps = readResolver(at, {
    active: new Set(),
    documents: new Map(),
    onSource: options.onSource,
    root,
    sources: new Map(),
  });
  const modifiers = steps.filter((step) => step.kind === "modifier");
  const contexts = context ? [selectContext(modifiers, context, at)] : contextMatrix(modifiers);
  return contexts.map((selection) => {
    try {
      return evaluate(steps, selection);
    } catch (error) {
      if (!(error instanceof Error) || !Object.keys(selection).length) throw error;
      throw new Error(`${error.message} Context: ${JSON.stringify(selection)}.`, { cause: error });
    }
  });
}
