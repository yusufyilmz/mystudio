import {
  type JsonObject,
  pointerParts,
  propertyAt,
  requireKeys,
  requireObject,
  type TokenLocation,
  tokenError,
} from "./token-json.ts";

const tokenTypes = [
  "color",
  "dimension",
  "duration",
  "number",
  "cubicBezier",
  "fontFamily",
  "shadow",
] as const;
export type TokenType = (typeof tokenTypes)[number];

export type ColorValue = {
  colorSpace: "srgb";
  components: readonly [number, number, number];
  alpha: number;
  hex?: string;
};
type DimensionValue = { value: number; unit: "px" | "rem" };
export type FontFamilyValue = string | readonly string[];
export interface ShadowValue {
  blur: DimensionValue;
  color: ColorValue;
  inset?: false;
  offsetX: DimensionValue;
  offsetY: DimensionValue;
  spread: DimensionValue;
}

export type TokenValue =
  | ColorValue
  | DimensionValue
  | { value: number; unit: "ms" | "s" }
  | readonly [number, number, number, number]
  | FontFamilyValue
  | ShadowValue
  | number;

interface TokenDefinition extends TokenLocation {
  alias?: string;
  authored: unknown;
  extensions?: JsonObject;
  kind: "token";
  type: TokenType | undefined;
}
export interface TokenGroup {
  children: ReadonlyMap<string, TokenGroup | TokenDefinition>;
  kind: "group";
  type: TokenType | undefined;
}
export interface ResolvedToken extends TokenLocation {
  alias?: string;
  authored: unknown;
  extensions?: JsonObject;
  type: TokenType;
  value: TokenValue;
}

const metadataKeys = ["$type", "$description", "$deprecated", "$extensions"];
const tokenKeys = [...metadataKeys, "$value", "$ref"];

function checkName(name: string, at: TokenLocation, rootToken: boolean) {
  if (rootToken && name === "$root") return;
  if (!name || name.startsWith("$") || /[{}.]/.test(name)) {
    tokenError(at, `Invalid or reserved token name "${name}".`);
  }
}

function readType(raw: JsonObject, at: TokenLocation): TokenType | undefined {
  const type = raw.$type;
  if (type === undefined) return undefined;
  const supported = tokenTypes.find((candidate) => candidate === type);
  if (!supported) tokenError(propertyAt(at, "$type"), `Unsupported token type "${String(type)}".`);
  return supported;
}

function readMetadata(raw: JsonObject, at: TokenLocation) {
  if ("$description" in raw && typeof raw.$description !== "string") {
    tokenError(propertyAt(at, "$description"), "Expected a description string.");
  }
  if (
    "$deprecated" in raw &&
    typeof raw.$deprecated !== "boolean" &&
    typeof raw.$deprecated !== "string"
  ) {
    tokenError(propertyAt(at, "$deprecated"), "Expected a boolean or deprecation message.");
  }
  return {
    extensions:
      "$extensions" in raw
        ? requireObject(raw.$extensions, propertyAt(at, "$extensions"))
        : undefined,
    type: readType(raw, at),
  };
}

function aliasPath(value: unknown, at: TokenLocation) {
  if (typeof value !== "string" || (!value.includes("{") && !value.includes("}"))) return undefined;
  const match = /^\{([^{}]+)\}$/.exec(value);
  if (!match?.[1]) tokenError(at, "Expected a typed value or a complete {path.to.token} alias.");
  for (const part of match[1].split(".")) checkName(part, at, true);
  return match[1];
}

function pointerAlias(ref: unknown, at: TokenLocation) {
  if (typeof ref !== "string" || !ref.startsWith("#")) {
    tokenError(at, "Expected a local JSON Pointer to a complete token value.");
  }
  const pointer = pointerParts(ref.slice(1), at);
  if (pointer.length < 2 || pointer.pop() !== "$value") {
    tokenError(
      at,
      "Expected a JSON Pointer ending in /$value. Property-level references are unsupported.",
    );
  }
  for (const part of pointer) checkName(part, at, true);
  return pointer.join(".");
}

function readToken(raw: JsonObject, at: TokenLocation): TokenDefinition {
  requireKeys(raw, tokenKeys, at);
  const { type, extensions } = readMetadata(raw, at);
  const reference = Object.hasOwn(raw, "$ref");
  if (reference && Object.hasOwn(raw, "$value")) {
    tokenError(at, "Use either $value or a complete $ref.");
  }
  const alias = reference
    ? pointerAlias(raw.$ref, propertyAt(at, "$ref"))
    : aliasPath(raw.$value, propertyAt(at, "$value"));
  return {
    ...at,
    authored: reference ? { $ref: raw.$ref } : raw.$value,
    kind: "token",
    type,
    ...(alias === undefined ? {} : { alias }),
    ...(extensions === undefined ? {} : { extensions }),
  };
}

function isToken(raw: JsonObject) {
  return Object.hasOwn(raw, "$value") || Object.hasOwn(raw, "$ref");
}

export function readTokenGroup(raw: unknown, at: TokenLocation, isRoot = true): TokenGroup {
  const group = requireObject(raw, at);
  const { type } = readMetadata(group, at);
  const children = new Map<string, TokenGroup | TokenDefinition>();
  for (const [name, value] of Object.entries(group)) {
    if (metadataKeys.includes(name)) continue;
    const child = propertyAt(at, name);
    if (name === "$schema" && isRoot) {
      if (typeof value !== "string") tokenError(child, "Expected a schema URL string.");
      continue;
    }
    if (name === "$extends" || name === "$ref" || name === "$value") {
      tokenError(child, "Unsupported property at the group root.");
    }
    checkName(name, child, !isRoot);
    const object = requireObject(value, child);
    if (isToken(object)) children.set(name, readToken(object, child));
    else if (name === "$root") tokenError(child, "A $root entry must be a token.");
    else children.set(name, readTokenGroup(object, child, false));
  }
  return { children, kind: "group", type };
}

export function mergeTokenGroups(earlier: TokenGroup, later: TokenGroup): TokenGroup {
  const children = new Map(earlier.children);
  for (const [key, incoming] of later.children) {
    const previous = children.get(key);
    children.set(
      key,
      incoming.kind === "group" && previous?.kind === "group"
        ? mergeTokenGroups(previous, incoming)
        : incoming,
    );
  }
  return { children, kind: "group", type: later.type ?? earlier.type };
}

function finite(value: unknown, at: TokenLocation) {
  if (typeof value !== "number" || !Number.isFinite(value))
    tokenError(at, "Expected a finite number.");
  return value;
}

function unitRange(value: unknown, at: TokenLocation) {
  const number = finite(value, at);
  if (number < 0 || number > 1) tokenError(at, "Expected a number from 0 to 1.");
  return number;
}

function readColor(value: unknown, at: TokenLocation): ColorValue {
  const color = requireObject(value, at);
  requireKeys(color, ["colorSpace", "components", "alpha", "hex"], at);
  if (color.colorSpace !== "srgb") tokenError(propertyAt(at, "colorSpace"), 'Expected "srgb".');
  const componentsAt = propertyAt(at, "components");
  if (!Array.isArray(color.components) || color.components.length !== 3) {
    tokenError(componentsAt, "Expected three sRGB components.");
  }
  if (
    color.hex !== undefined &&
    (typeof color.hex !== "string" || !/^#[0-9a-f]{6}$/i.test(color.hex))
  ) {
    tokenError(propertyAt(at, "hex"), "Expected a six-digit fallback hex color.");
  }
  return {
    alpha: unitRange(color.alpha, propertyAt(at, "alpha")),
    colorSpace: "srgb",
    components: [
      unitRange(color.components[0], propertyAt(componentsAt, 0)),
      unitRange(color.components[1], propertyAt(componentsAt, 1)),
      unitRange(color.components[2], propertyAt(componentsAt, 2)),
    ],
    ...(color.hex === undefined ? {} : { hex: color.hex }),
  };
}

function readUnit<Unit extends string>(
  value: unknown,
  at: TokenLocation,
  units: readonly Unit[],
): { value: number; unit: Unit } {
  const object = requireObject(value, at);
  requireKeys(object, ["value", "unit"], at);
  const unit = units.find((candidate) => candidate === object.unit);
  if (unit === undefined) tokenError(propertyAt(at, "unit"), `Expected ${units.join(" or ")}.`);
  return { unit, value: finite(object.value, propertyAt(at, "value")) };
}

function readBezier(value: unknown, at: TokenLocation): readonly [number, number, number, number] {
  if (!Array.isArray(value) || value.length !== 4) {
    tokenError(at, "Expected four cubic Bézier coordinates.");
  }
  return [
    unitRange(value[0], propertyAt(at, 0)),
    finite(value[1], propertyAt(at, 1)),
    unitRange(value[2], propertyAt(at, 2)),
    finite(value[3], propertyAt(at, 3)),
  ];
}

const genericFontFamilies = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui",
  "ui-serif",
  "ui-sans-serif",
  "ui-monospace",
  "ui-rounded",
  "emoji",
  "math",
  "fangsong",
]);

export function isGenericFontFamily(name: string) {
  return genericFontFamilies.has(name.toLowerCase());
}

function readFontName(value: unknown, at: TokenLocation) {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    /[{}]/.test(value) ||
    [...value].some((character) => character.charCodeAt(0) < 32)
  ) {
    tokenError(at, "Expected a nonempty literal font family name.");
  }
  return value;
}

export function validateFontFamily(value: unknown, at: TokenLocation): FontFamilyValue {
  if (typeof value === "string") return readFontName(value, at);
  if (!Array.isArray(value) || !value.length) {
    tokenError(at, "Expected a font family name or an ordered list of fallback names.");
  }
  return value.map((name, index) => readFontName(name, propertyAt(at, index)));
}

export function validateDropShadow(value: unknown, at: TokenLocation): ShadowValue {
  const shape = requireObject(value, at);
  requireKeys(shape, ["color", "offsetX", "offsetY", "blur", "spread", "inset"], at);
  const dimension = (key: string) =>
    readUnit(shape[key], propertyAt(at, key), ["px", "rem"] as const);
  const spread = dimension("spread");
  const blur = dimension("blur");
  if (spread.value !== 0)
    tokenError(propertyAt(at, "spread"), "CSS drop shadows require zero spread.");
  if (blur.value < 0)
    tokenError(propertyAt(at, "blur"), "CSS drop shadow blur cannot be negative.");
  if (shape.inset !== undefined && shape.inset !== false)
    tokenError(propertyAt(at, "inset"), "CSS drop shadows cannot be inset.");
  return {
    blur,
    color: readColor(shape.color, propertyAt(at, "color")),
    offsetX: dimension("offsetX"),
    offsetY: dimension("offsetY"),
    spread,
    ...(shape.inset === false ? { inset: false as const } : {}),
  };
}

export function validateLiteralValue(
  type: TokenType,
  value: unknown,
  at: TokenLocation,
): TokenValue {
  switch (type) {
    case "color":
      return readColor(value, at);
    case "dimension":
      return readUnit(value, at, ["px", "rem"] as const);
    case "duration":
      return readUnit(value, at, ["ms", "s"] as const);
    case "number":
      return finite(value, at);
    case "cubicBezier":
      return readBezier(value, at);
    case "fontFamily":
      return validateFontFamily(value, at);
    case "shadow":
      return validateDropShadow(value, at);
  }
}

function flatten(group: TokenGroup) {
  const tokens = new Map<string, { token: TokenDefinition; inherited?: TokenType }>();
  function visit(parent: TokenGroup, prefix: string, inherited?: TokenType) {
    const type = parent.type ?? inherited;
    for (const [name, child] of parent.children) {
      const path = prefix ? `${prefix}.${name}` : name;
      if (child.kind === "group") visit(child, path, type);
      else tokens.set(path, { inherited: type, token: child });
    }
  }
  visit(group, "");
  return tokens;
}

export function validateTokens(group: TokenGroup): ReadonlyMap<string, ResolvedToken> {
  const authored = flatten(group);
  const resolved = new Map<string, ResolvedToken>();
  const active = new Set<string>();

  function visit(path: string, at: TokenLocation): ResolvedToken {
    const cached = resolved.get(path);
    if (cached) return cached;
    const entry = authored.get(path);
    if (!entry) tokenError(at, `Unresolved token alias "${path}".`);
    const { token, inherited } = entry;
    const valueAt = propertyAt(token, "$value");
    if (active.has(path)) {
      tokenError(valueAt, `Circular token aliases: ${[...active, path].join(" -> ")}.`);
    }
    active.add(path);
    const result =
      token.alias === undefined
        ? resolveValue(token, inherited)
        : resolveAlias(token, visit(token.alias, valueAt), valueAt);
    active.delete(path);
    resolved.set(path, result);
    return result;
  }

  return new Map([...authored].map(([path, { token }]) => [path, visit(path, token)]));
}

function resolveValue(token: TokenDefinition, inherited: TokenType | undefined): ResolvedToken {
  const type = token.type ?? inherited;
  if (!type) tokenError(propertyAt(token, "$type"), "Expected an explicit or inherited type.");
  const { kind: _, ...fields } = token;
  return {
    ...fields,
    type,
    value: validateLiteralValue(type, token.authored, propertyAt(token, "$value")),
  };
}

function resolveAlias(
  token: TokenDefinition,
  target: ResolvedToken,
  at: TokenLocation,
): ResolvedToken {
  if (token.type && token.type !== target.type) {
    tokenError(
      at,
      `Expected alias type "${token.type}", found "${target.type}" at "${token.alias}".`,
    );
  }
  const { kind: _, ...fields } = token;
  return { ...fields, type: target.type, value: target.value };
}
