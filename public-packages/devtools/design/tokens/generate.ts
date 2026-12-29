import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";

import { formatCssValue, shiftDecimal } from "./css-value.ts";
import { buildExport, type ExportPlacement } from "./export.ts";
import { readManifest } from "./manifest.ts";
import { writeOutputs } from "./outputs.ts";
import type { Profile } from "./profile.ts";
import {
  type ResolvedContext,
  type ResolvedToken,
  resolveTokens,
  type TokenContext,
} from "./resolve.ts";
import { jsonObject } from "./token-json.ts";
import type { TokenValue } from "./validate.ts";

type TypeScriptFormat = "milliseconds" | "value";
interface TypeScriptEntry {
  format: TypeScriptFormat;
  path: string;
}
interface Generation {
  families: Set<string>;
  typescript: Map<string, Map<string, TypeScriptEntry>>;
}

interface CandidateOptions {
  config: string;
  input: string;
}

const identifier = /^[a-z_$][\w$]*$/i;
const reserved = new Set(
  "arguments await break case catch class const continue debugger default delete do else enum eval export extends false finally for function if implements import in instanceof interface let new null package private protected public return static super switch this throw true try typeof var void while with yield".split(
    " ",
  ),
);

function readTypeScript(input: unknown): Generation["typescript"] {
  if (input === undefined) return new Map();
  if (!jsonObject(input)) throw new Error("profile.generation.typescript must be an object.");
  const output: Generation["typescript"] = new Map();
  for (const [name, fields] of Object.entries(input)) {
    if (!identifier.test(name) || reserved.has(name) || !jsonObject(fields)) {
      throw new Error(`Invalid TypeScript export "${name}" in the token generation profile.`);
    }
    const entries = new Map<string, TypeScriptEntry>();
    for (const [key, entry] of Object.entries(fields)) {
      if (
        !jsonObject(entry) ||
        typeof entry.path !== "string" ||
        !entry.path ||
        (entry.format !== "milliseconds" && entry.format !== "value")
      ) {
        throw new Error(`Invalid TypeScript projection "${name}.${key}".`);
      }
      entries.set(key, { format: entry.format, path: entry.path });
    }
    output.set(name, entries);
  }
  return output;
}

function readGeneration(input: unknown): Generation {
  if (!jsonObject(input) || !jsonObject(input.generation)) {
    throw new Error("Manifest needs profile.generation.");
  }
  const { families, typescript } = input.generation;
  if (
    !Array.isArray(families) ||
    !families.length ||
    !families.every((family) => typeof family === "string" && /^[a-z0-9-]+$/.test(family))
  ) {
    throw new Error("profile.generation needs a list of export families.");
  }
  return { families: new Set<string>(families), typescript: readTypeScript(typescript) };
}

function contextMatrix(containing: Profile, contexts: ResolvedContext[]) {
  const { axes } = containing;
  const count = axes.reduce((product, axis) => product * axis.contexts.length, 1);
  if (
    contexts.length !== count ||
    contexts.some(
      ({ context }) =>
        Object.keys(context).length !== axes.length ||
        axes.some(({ name, contexts: values }) => !values.includes(context[name] ?? "")),
    )
  ) {
    throw new Error("Resolver contexts do not match the manifest’s generation profile.");
  }
  const key = (context: TokenContext) => JSON.stringify(axes.map(({ name }) => context[name]));
  return {
    defaults: Object.fromEntries(axes.map(({ name, default: value }) => [name, value])),
    key,
    tokensByContext: new Map(contexts.map(({ context, tokens }) => [key(context), tokens])),
  };
}

function cssToken(
  placement: ExportPlacement,
  matrix: ReturnType<typeof contextMatrix>,
  pathsToCss: ReadonlyMap<string, string>,
) {
  const { path, rule, token: expected, conversion } = placement;
  const render = (context: TokenContext) => {
    const authored = matrix.tokensByContext.get(matrix.key(context))?.get(path);
    if (!authored) throw new Error(`Missing token "${path}" in ${JSON.stringify(context)}.`);
    if (authored.type !== expected.$type) {
      throw new Error(`Token "${path}" needs a ${expected.$type} value, found ${authored.type}.`);
    }
    return formatCssValue(authored.authored, conversion, pathsToCss);
  };
  if (rule.split && rule.axis) {
    return `light-dark(${render({ ...matrix.defaults, [rule.axis]: "light" })}, ${render({ ...matrix.defaults, [rule.axis]: "dark" })})`;
  }
  const context =
    rule.axis && rule.context ? { ...matrix.defaults, [rule.axis]: rule.context } : matrix.defaults;
  return render(context);
}

interface CssBlock {
  declarations: string[];
  lastOrder: number;
  scope: string[];
  source: string;
}

function rulesForCss(
  placements: ExportPlacement[],
  render: (placement: ExportPlacement) => string,
) {
  const entries = new Map(placements.map((placement) => [placement.declaration.order, placement]));
  const blocks: CssBlock[] = [];
  for (const [order, placement] of [...entries].sort(([a], [b]) => a - b)) {
    const { ancestry, file, property, rawProperty, important } = placement.declaration;
    if (!ancestry.length) throw new Error(`Unscoped CSS declaration "${property}" in ${file}.`);
    const value = render(placement);
    const line = `${rawProperty ?? property}: ${value}${important ? " !important" : ""};`;
    const recent = blocks.at(-1);
    if (
      recent &&
      recent.source === file &&
      recent.lastOrder === order - 1 &&
      isDeepStrictEqual(recent.scope, ancestry)
    ) {
      recent.declarations.push(line);
      recent.lastOrder = order;
    } else {
      blocks.push({ declarations: [line], lastOrder: order, scope: ancestry, source: file });
    }
  }
  return blocks.map(({ scope, declarations }) =>
    scope.reduceRight(
      (body, header) => `${header} {\n${body.replace(/^/gm, "  ")}\n}`,
      declarations.join("\n"),
    ),
  );
}

function staticToken(path: string, contexts: ResolvedContext[]): ResolvedToken {
  const first = contexts[0]?.tokens.get(path);
  if (!first) throw new Error(`Missing TypeScript token "${path}".`);
  if (
    contexts.some(({ tokens }) => {
      const token = tokens.get(path);
      return token?.type !== first.type || !isDeepStrictEqual(token.value, first.value);
    })
  ) {
    throw new Error(`TypeScript token "${path}" varies by context.`);
  }
  return first;
}

function typeScriptValue(entry: TypeScriptEntry, contexts: ResolvedContext[]): TokenValue {
  const token = staticToken(entry.path, contexts);
  if (entry.format === "value") return token.value;
  const value: unknown = token.value;
  if (
    token.type !== "duration" ||
    !jsonObject(value) ||
    typeof value.value !== "number" ||
    (value.unit !== "ms" && value.unit !== "s")
  ) {
    throw new Error(`TypeScript token "${entry.path}" needs a duration for milliseconds.`);
  }
  return value.unit === "s" ? shiftDecimal(value.value, 3) : value.value;
}

function typeScriptLiteral(value: TokenValue) {
  // Compact values remain reviewable and produce stable source across environments.
  return Array.isArray(value)
    ? `[${value.map((element: unknown) => JSON.stringify(element)).join(", ")}]`
    : JSON.stringify(value);
}

function renderTypeScript(exports: Generation["typescript"], contexts: ResolvedContext[]) {
  if (!exports.size) return undefined;
  const definitions = [...exports].map(([name, fields]) => {
    const lines = [...fields].map(([key, entry]) => {
      const property =
        identifier.test(key) && key !== "__proto__" ? key : `[${JSON.stringify(key)}]`;
      return `  ${property}: ${typeScriptLiteral(typeScriptValue(entry, contexts))},`;
    });
    return `export const ${name} = {\n${lines.join("\n")}\n} as const;`;
  });
  return `// Generated by devtools tokens generate.\n\n${definitions.join("\n\n")}\n`;
}

export function renderMotionTypeScript(profile: unknown, contexts: ResolvedContext[]) {
  return renderTypeScript(readGeneration(profile).typescript, contexts);
}

export function buildCandidates({ config, input }: CandidateOptions) {
  const generation = readGeneration(readManifest(resolve(config)).profile);
  const baseline = buildExport(config);
  const owners = baseline.ownership.filter(({ family }) => generation.families.has(family));
  for (const family of generation.families) {
    if (!owners.some((owner) => owner.family === family))
      throw new Error(`Unknown generation family "${family}".`);
  }
  const paths = new Set(owners.map(({ path }) => path));
  const pathsToCss = new Map(
    baseline.ownership.flatMap(({ path, property }) => (path ? [[path, property] as const] : [])),
  );
  const protectedFiles = new Set(baseline.inputFiles);
  const contexts = resolveTokens(input, undefined, {
    onSource: (source) => protectedFiles.add(source),
  });
  const matrix = contextMatrix(baseline.profile, contexts);
  const blocks = rulesForCss(
    baseline.placements.filter(({ path }) => paths.has(path)),
    (placement) => cssToken(placement, matrix, pathsToCss),
  );
  const files = new Map([
    ["candidate.css", `/* Generated by devtools tokens generate. */\n\n${blocks.join("\n\n")}\n`],
  ]);
  const motion = renderTypeScript(generation.typescript, contexts);
  if (motion !== undefined) files.set("motion.ts", motion);
  return { files, protectedFiles };
}

export function generateTokens(options: CandidateOptions & { out: string; check?: boolean }) {
  const { files, protectedFiles } = buildCandidates(options);
  return {
    changed: writeOutputs(options.out, files, { check: options.check, protectedFiles }),
    files: [...files.keys()],
  };
}
