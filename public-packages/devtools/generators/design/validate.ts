import { extractLinks, headingAnchors } from "../../checks/links/markdown-links.ts";
import { markdown, object, text } from "../../lookup/markdown.ts";
import { countLookupTokens } from "../../lookup/output.ts";
import type { DesignSettings } from "../../shared/settings.ts";

const sections = [
  ["Overview", "Brand & Style"],
  ["Colors"],
  ["Typography"],
  ["Layout", "Layout & Spacing"],
  ["Elevation & Depth", "Elevation"],
  ["Shapes"],
  ["Motion & Micro-interaction", "Motion & Micro-interactions", "Motion"],
  ["Voice & Content Strategy"],
  ["Components"],
  ["Do's and Don'ts", "Dos and Donts"],
];

// Follow YAML values only. Comments and Markdown examples are not references.
function resolveReference(data: Record<string, unknown>, input: unknown) {
  const seen = new Set<string>();
  let value = input;
  while (typeof value === "string") {
    const key = /^\{([\w-]+(?:\.[\w-]+)+)\}$/.exec(value)?.[1];
    if (!key) break;
    if (seen.has(key)) throw new Error(`DESIGN.md reference cycle at {${key}}.`);
    seen.add(key);
    value = data;
    for (const part of key.split(".")) {
      if (!object(value) || !Object.hasOwn(value, part))
        throw new Error(`The DESIGN.md header refers to missing {${key}}.`);
      value = value[part];
    }
  }
  return value;
}

// Only opaque sRGB pairs can be measured without knowing the rendered backdrop.
function luminance(color: unknown) {
  if (typeof color !== "string") return;
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color)?.[1];
  const rgb = /^rgb\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)\s*\)$/i.exec(color);
  if (!hex && !rgb) return;
  const channels = hex
    ? (hex.length === 3 ? hex.replace(/./g, "$&$&") : hex)
        .match(/../g)
        ?.map((x) => Number.parseInt(x, 16))
    : rgb?.slice(1).map(Number);
  if (!channels || channels.some((x) => x > 255)) return;
  const [r = 0, g = 0, b = 0] = channels.map((channel) => {
    const v = channel / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function validateTokens(data: Record<string, unknown>) {
  const visited = new Set<object>();
  function visit(value: unknown) {
    if (typeof value === "string") {
      for (const [reference] of value.matchAll(/\{[\w-]+(?:\.[\w-]+)+\}/g))
        resolveReference(data, reference);
    }
    if (!value || typeof value !== "object" || visited.has(value)) return;
    visited.add(value);
    for (const child of Object.values(value)) visit(child);
  }
  visit(data);
  const warnings: string[] = [];
  if (data.components === undefined || data.components === null) return warnings;
  if (!object(data.components)) throw new Error("DESIGN.md components must be a map.");
  for (const [name, component] of Object.entries(data.components)) {
    if (!object(component)) throw new Error(`DESIGN.md components.${name} must be a map.`);
    for (const field of ["backgroundColor", "textColor"]) {
      if (field in component && typeof resolveReference(data, component[field]) !== "string")
        throw new Error(`DESIGN.md components.${name}.${field} must resolve to a color string.`);
    }
    if (component.backgroundColor === undefined || component.textColor === undefined) continue;
    const background = luminance(resolveReference(data, component.backgroundColor));
    const foreground = luminance(resolveReference(data, component.textColor));
    if (background === undefined || foreground === undefined) {
      warnings.push(`Verify components.${name} contrast on its rendered surface.`);
      continue;
    }
    const ratio =
      (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05);
    if (ratio < 4.5)
      throw new Error(
        `DESIGN.md components.${name} contrast ${ratio.toFixed(3)}:1 is below 4.5:1 for normal text.`,
      );
  }
  return warnings;
}

export function validateGuide(body: string, output: string, settings: DesignSettings) {
  const warnings: string[] = [];
  let previous = -1;
  const seen = new Set<number>();
  for (const node of markdown(body).nodes) {
    if (node.type !== "heading" || node.depth !== 2) continue;
    const heading = text(node);
    const index = sections.findIndex((names) => names.includes(heading));
    if (index < 0) {
      if (/^do\b/i.test(heading)) warnings.push(`Use ## Do's and Don'ts instead of ## ${heading}.`);
      continue;
    }
    if (seen.has(index)) throw new Error(`Duplicate DESIGN.md section: ${heading}.`);
    if (index < previous) throw new Error(`DESIGN.md section out of order: ${heading}.`);
    seen.add(index);
    previous = index;
  }
  const anchors = headingAnchors(body);
  for (const { url } of extractLinks(body)) {
    if (url.startsWith("#") && url.length > 1 && !anchors.has(decodeURIComponent(url.slice(1))))
      throw new Error(`DESIGN.md has a broken anchor: ${url}.`);
  }
  const { maxBytes = 30000, maxTokens = 7000 } = settings;
  for (const [unit, limit] of [
    ["bytes", maxBytes],
    ["tokens", maxTokens],
  ] as const) {
    if (!Number.isSafeInteger(limit) || limit < 1)
      throw new Error(`Invalid DESIGN.md budget for ${unit}.`);
    const value = unit === "bytes" ? Buffer.byteLength(output) : countLookupTokens(output);
    if (value > limit)
      warnings.push(
        `DESIGN.md has ${value} ${unit} (budget ${limit}${unit === "tokens" ? ", cl100k_base" : ""}).`,
      );
  }
  return warnings;
}
