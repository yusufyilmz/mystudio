import { isDeepStrictEqual } from "node:util";

import { asRecord, type FigmaBinding, type FigmaVariable } from "./figma-snapshot-data.ts";

export function aliasId(value: unknown) {
  const ref = asRecord(value);
  return ref?.type === "VARIABLE_ALIAS" && typeof ref.id === "string" ? ref.id : undefined;
}

export function unit(value: unknown) {
  return asRecord(value)?.unit;
}

function color(value: unknown) {
  const rgba = asRecord(value);
  if (!rgba) return undefined;
  const components = [rgba.r, rgba.g, rgba.b];
  const alpha = rgba.a ?? 1;
  if (![...components, alpha].every((v) => typeof v === "number" && v >= 0 && v <= 1))
    return undefined;
  return { alpha, colorSpace: "srgb", components };
}

function curve(value: unknown) {
  if (value === "linear") return [0, 0, 1, 1];
  if (typeof value !== "string") return undefined;
  const body = /^cubic-bezier\(([^()]+)\)$/.exec(value)?.[1];
  if (!body) return undefined;
  const parts = body.split(",").map((part) => part.trim());
  if (parts.length !== 4 || parts.some((part) => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(part))) {
    return undefined;
  }
  const points = parts.map(Number);
  const [x1, , x2] = points;
  return points.every(Number.isFinite) &&
    x1 !== undefined &&
    x2 !== undefined &&
    x1 >= 0 &&
    x1 <= 1 &&
    x2 >= 0 &&
    x2 <= 1
    ? points
    : undefined;
}

function measure(value: number, conversion: FigmaBinding["conversion"]) {
  if (typeof conversion === "object") return { unit: "rem", value: value / conversion.pxPerRem };
  if (conversion && conversion !== "percent-to-ratio") return { unit: conversion, value };
  return undefined;
}

export function normalizeFigmaValue(
  value: unknown,
  figmaType: FigmaVariable["resolvedType"],
  type: string,
  conversion: FigmaBinding["conversion"],
): unknown {
  if (type === "color" && figmaType === "COLOR") return color(value);
  if (type === "cubicBezier" && figmaType === "STRING") return curve(value);
  if (figmaType !== "FLOAT" || typeof value !== "number" || !Number.isFinite(value))
    return undefined;
  if (type === "dimension" || type === "duration") return measure(value, conversion);
  if (type === "number") {
    if (conversion === "percent-to-ratio") return value / 100;
    if (conversion === undefined) return value;
  }
  return undefined;
}

function channelMatches(actual: unknown, expected: unknown) {
  // Figma color channels are stored as float32. Keep byte-level alpha and channels distinct.
  return (
    typeof actual === "number" &&
    typeof expected === "number" &&
    Math.abs(actual - expected) <= 1e-7
  );
}

export function figmaValueMatches(actual: unknown, expected: unknown, type: string) {
  if (type !== "color") return isDeepStrictEqual(actual, expected);
  const a = asRecord(actual);
  const e = asRecord(expected);
  if (
    !a ||
    !e ||
    a.colorSpace !== e.colorSpace ||
    !Array.isArray(a.components) ||
    !Array.isArray(e.components)
  ) {
    return false;
  }
  const channels: unknown[] = e.components;
  return (
    a.components.length === channels.length &&
    a.components.every((component, index) => channelMatches(component, channels[index])) &&
    channelMatches(a.alpha, e.alpha)
  );
}
