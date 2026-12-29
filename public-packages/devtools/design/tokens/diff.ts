import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { convertValue } from "./convert.ts";
import { buildExport } from "./export.ts";
import { writeOutputs } from "./outputs.ts";
import type { Profile } from "./profile.ts";
import { type ResolvedContext, resolveTokens, type TokenContext } from "./resolve.ts";
import { computedColor, semanticResolverFile } from "./semantic.ts";

interface Difference {
  actual?: unknown;
  context: TokenContext;
  expected?: unknown;
  kind: "context" | "missing" | "extra" | "type" | "alias" | "value" | "css" | "unsupported";
  path: string;
}

function contextKey(context: TokenContext) {
  return JSON.stringify(Object.entries(context).sort(([a], [b]) => a.localeCompare(b)));
}

function compareContext(
  baseline: ResolvedContext,
  candidate: ResolvedContext,
  differences: Difference[],
) {
  const { context } = baseline;
  let compared = 0;
  for (const [path, expected] of baseline.tokens) {
    const actual = candidate.tokens.get(path);
    if (!actual) {
      differences.push({ context, expected: expected.authored, kind: "missing", path });
      continue;
    }
    compared++;
    if (expected.type !== actual.type) {
      differences.push({
        actual: actual.type,
        context,
        expected: expected.type,
        kind: "type",
        path,
      });
    }
    if (expected.alias !== actual.alias) {
      differences.push({
        actual: actual.alias,
        context,
        expected: expected.alias,
        kind: "alias",
        path,
      });
    }
    if (!isDeepStrictEqual(expected.value, actual.value)) {
      differences.push({
        actual: actual.value,
        context,
        expected: expected.value,
        kind: "value",
        path,
      });
    }
  }
  for (const [path, actual] of candidate.tokens) {
    if (!baseline.tokens.has(path))
      differences.push({ actual: actual.authored, context, kind: "extra", path });
  }
  return compared;
}

function expectedContexts(result: ReturnType<typeof buildExport>, resolver: string) {
  const directory = mkdtempSync(join(tmpdir(), "dtcg-diff-"));
  try {
    writeOutputs(directory, result.files);
    return resolveTokens(join(directory, resolver));
  } finally {
    rmSync(directory, { force: true, recursive: true });
  }
}

function selectMode(value: string, context: TokenContext) {
  const match = /^light-dark\(\s*(#[\da-f]+)\s*,\s*(#[\da-f]+)\s*\)$/i.exec(value);
  return match?.[context.mode === "dark" ? 2 : 1] ?? value;
}

interface ComputedScope {
  window: {
    close(): void;
    document: {
      documentElement: { setAttribute(key: string, value: string): void };
      head: { appendChild(element: object): void };
      createElement(tag: "style"): { textContent: string };
    };
    getComputedStyle(element: object): { getPropertyValue(name: string): string };
  };
}

function cssAttributes(profile: Profile, context: TokenContext) {
  const attributes = Object.entries(profile.attributes);
  for (const { name, attribute, default: fallback } of profile.axes) {
    attributes.push([attribute, context[name] ?? fallback]);
  }
  return attributes;
}

function compareComputed(
  computed: ReturnType<ComputedScope["window"]["getComputedStyle"]>,
  { context, tokens }: ResolvedContext,
  names: ReadonlyMap<string | undefined, ReturnType<typeof buildExport>["ownership"][number]>,
  differences: Difference[],
  semantic: boolean,
) {
  let compared = 0;
  for (const [path, token] of tokens) {
    // Compare helper nodes in the graph, and public semantic roles in CSS.
    if (semantic && !path.startsWith("semantic.")) continue;
    const mapping = names.get(path);
    const property = semantic ? `--${path.slice("semantic.".length)}` : mapping?.property;
    if (!property) throw new Error(`No CSS source for ${path}.`);
    const raw = selectMode(computed.getPropertyValue(property).trim(), context);
    let value: unknown;
    try {
      value = semantic
        ? computedColor(raw, context.mode)
        : convertValue(
            raw,
            token.type,
            token.type === "color" ? "srgb" : (mapping?.conversion ?? ""),
            new Map(),
          );
    } catch {
      differences.push({
        actual: raw,
        context,
        expected: token.value,
        kind: raw ? "unsupported" : "missing",
        path,
      });
      continue;
    }
    compared++;
    if (!isDeepStrictEqual(token.value, value)) {
      differences.push({ actual: value, context, expected: token.value, kind: "css", path });
    }
  }
  return compared;
}

function compareCss(
  css: string,
  exported: ReturnType<typeof buildExport>,
  expected: ResolvedContext[],
  differences: Difference[],
  semantic: boolean,
) {
  const { JSDOM } = createRequire(import.meta.url)("jsdom") as { JSDOM: new () => ComputedScope };
  const names = new Map(exported.ownership.map((mapping) => [mapping.path, mapping]));
  let compared = 0;
  for (const contextTokens of expected) {
    const { context } = contextTokens;
    const { window } = new JSDOM();
    try {
      const { document } = window;
      const style = document.createElement("style");
      style.textContent = css;
      document.head.appendChild(style);
      const attributes = semantic
        ? Object.entries(context).filter(([key, value]) => key !== "brand" || value !== "none")
        : cssAttributes(exported.profile, context);
      for (const [attribute, value] of attributes) {
        document.documentElement.setAttribute(`data-${attribute}`, value);
      }
      const computed = window.getComputedStyle(document.documentElement);
      compared += compareComputed(computed, contextTokens, names, differences, semantic);
    } finally {
      window.close();
    }
  }
  return compared;
}

export function diffTokens(config: string, input: string, compiledCss?: string) {
  const exported = buildExport(config);
  const resolved = resolveTokens(input);
  // A candidate can be renamed. Identify the semantic graph by its axes.
  const semantic =
    exported.profile.semantic !== undefined &&
    resolved.some(({ context }) => "theme" in context && "brand" in context);
  const expected = expectedContexts(exported, semantic ? semanticResolverFile : exported.resolver);
  const actual = new Map(resolved.map((context) => [contextKey(context.context), context]));
  const differences: Difference[] = [];
  let compared = 0;
  for (const baseline of expected) {
    const key = contextKey(baseline.context);
    const candidate = actual.get(key);
    if (!candidate) {
      differences.push({
        context: baseline.context,
        expected: "present",
        kind: "context",
        path: "",
      });
      continue;
    }
    actual.delete(key);
    compared += compareContext(baseline, candidate, differences);
  }
  for (const { context } of actual.values())
    differences.push({ actual: "extra", context, kind: "context", path: "" });
  const graphMissing = differences.filter(({ kind }) => kind === "missing").length;
  const cssCompared =
    compiledCss === undefined
      ? 0
      : compareCss(compiledCss, exported, expected, differences, semantic);
  return {
    compared,
    contexts: expected.length,
    cssCompared,
    differences,
    missing: differences.filter(({ kind }) => kind === "missing").length,
    skipped: expected.reduce((sum, row) => sum + row.tokens.size, 0) - compared - graphMissing,
    unsupported: differences.filter(({ kind }) => kind === "unsupported").length,
  };
}
