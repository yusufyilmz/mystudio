import { readFileSync } from "node:fs";

import { parseDocument } from "yaml";

export interface TokenLocation {
  pointer: string;
  source: string;
}

export type JsonObject = Record<string, unknown>;

export function jsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function tokenError(at: TokenLocation, message: string): never {
  throw new Error(`${at.source}#${at.pointer}: ${message}`);
}

export function propertyAt(at: TokenLocation, property: string | number): TokenLocation {
  const part = String(property).replaceAll("~", "~0").replaceAll("/", "~1");
  return { pointer: `${at.pointer}/${part}`, source: at.source };
}

export function requireObject(value: unknown, at: TokenLocation) {
  if (!jsonObject(value)) tokenError(at, "Expected an object.");
  return value;
}

export function requireKeys(value: JsonObject, allowed: readonly string[], at: TokenLocation) {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) tokenError(propertyAt(at, key), "Unsupported property.");
  }
}

export function readTokenJson(source: string): unknown {
  const input = readFileSync(source, "utf8");
  // Check keys against the source text before JSON.parse can overwrite a duplicate.
  const duplicate = parseDocument(input, { prettyErrors: true }).errors.find(
    ({ code }) => code === "DUPLICATE_KEY",
  );
  if (duplicate) {
    const at = duplicate.linePos?.[0];
    throw new Error(`${source}:${at?.line ?? 1}:${at?.col ?? 1}: Duplicate JSON key.`);
  }
  try {
    return JSON.parse(input) as unknown;
  } catch {
    throw new Error(`${source}: Invalid JSON.`);
  }
}

export function decodeLocalPart(value: string, at: TokenLocation) {
  try {
    return decodeURIComponent(value);
  } catch {
    return tokenError(at, "Invalid percent escape in reference.");
  }
}

export function pointerParts(fragment: string, at: TokenLocation) {
  const pointer = decodeLocalPart(fragment, at);
  if (!pointer) return [];
  if (!pointer.startsWith("/") || /~(?![01])/.test(pointer)) {
    tokenError(at, `Invalid JSON Pointer "${fragment}".`);
  }
  return pointer
    .slice(1)
    .split("/")
    .map((part) => part.replaceAll("~1", "/").replaceAll("~0", "~"));
}

export function readPointer(document: unknown, pointer: string[], at: TokenLocation): unknown {
  let current = document;
  for (const part of pointer) {
    if (Array.isArray(current) && /^(?:0|[1-9]\d*)$/.test(part) && Object.hasOwn(current, part)) {
      current = current[Number(part)] as unknown;
    } else if (jsonObject(current) && Object.hasOwn(current, part)) {
      current = current[part];
    } else {
      tokenError(at, `Unresolved JSON Pointer "/${pointer.join("/")}".`);
    }
  }
  return current;
}
