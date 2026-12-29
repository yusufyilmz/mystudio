import { readFileSync, realpathSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";

import { isTokenWhiteSpaceOrComment, TokenType, tokenize } from "@csstools/css-tokenizer";
import { type AtRule, type ChildNode, type Declaration, parse, type Root } from "postcss";

import { checkOwnership, readManifest } from "./manifest.ts";

interface Location {
  column: number;
  file: string;
  line: number;
}

interface Import extends Location {
  conditions: string;
  external: boolean;
  specifier: string;
  target?: string;
}

interface Reference {
  fallback: boolean;
  property: string;
}

interface SourceScope extends Location {
  ancestry: string[];
  via: Import[];
}

export interface TokenDeclaration extends SourceScope {
  important: boolean;
  order: number;
  property: string;
  rawProperty?: string;
  references: Reference[];
  reset?: string;
  value: string;
}

interface Registration extends SourceScope {
  initialValue?: string;
  property: string;
}

const resetKeywords = new Set(["initial", "inherit", "unset", "revert", "revert-layer"]);

function significantTokens(css: string) {
  return tokenize({ css }).filter((token) => !isTokenWhiteSpaceOrComment(token));
}

function customProperty(raw: string) {
  const [name, end] = significantTokens(raw);
  if (
    name?.[0] === TokenType.Ident &&
    end?.[0] === TokenType.EOF &&
    name[4].value.startsWith("--")
  ) {
    return name[4].value;
  }
  return undefined;
}

function references(value: string) {
  const tokens = significantTokens(value);
  return tokens.flatMap((token, index): Reference[] => {
    const name = tokens[index + 1];
    if (
      token[0] !== TokenType.Function ||
      token[4].value.toLowerCase() !== "var" ||
      name?.[0] !== TokenType.Ident ||
      !name[4].value.startsWith("--")
    )
      return [];
    return [{ fallback: tokens[index + 2]?.[0] === TokenType.Comma, property: name[4].value }];
  });
}

function importParams(node: AtRule, at: string) {
  const params = node.raws.params?.raw ?? node.params;
  const [first, second, third] = significantTokens(params);
  if (first?.[0] === TokenType.String || first?.[0] === TokenType.URL) {
    return { conditions: params.slice(first[3] + 1).trim(), specifier: first[4].value };
  }
  if (
    first?.[0] === TokenType.Function &&
    first[4].value.toLowerCase() === "url" &&
    second?.[0] === TokenType.String &&
    third?.[0] === TokenType.CloseParen
  ) {
    return { conditions: params.slice(third[3] + 1).trim(), specifier: second[4].value };
  }
  throw new Error(`${at}: expected a string or URL in @import.`);
}

function within(root: string, file: string) {
  const path = relative(root, file);
  return path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

function readDeclaration(
  node: Declaration,
  scope: SourceScope,
  order: number,
): TokenDeclaration | undefined {
  const wildcardReset =
    /^--[\w-]*\*$/.test(node.prop) && scope.ancestry.some((rule) => /^@theme(?:\s|$)/.test(rule));
  const property = wildcardReset ? node.prop : customProperty(node.prop);
  if (!property) return undefined;
  const value = node.raws.value?.raw ?? node.value;
  const keyword = node.value.trim().toLowerCase();
  return {
    ...scope,
    important: Boolean(node.important),
    order,
    property,
    ...(property !== node.prop ? { rawProperty: node.prop } : {}),
    references: references(value),
    value,
    ...(resetKeywords.has(keyword) ? { reset: keyword } : {}),
  };
}

function readRegistration(node: AtRule, scope: SourceScope): Registration | undefined {
  if (node.name.toLowerCase() !== "property") return undefined;
  const property = customProperty(node.params);
  if (!property) return undefined;
  const initial = node.nodes?.find(
    (child) => child.type === "decl" && child.prop.toLowerCase() === "initial-value",
  );
  return {
    ...scope,
    property,
    ...(initial?.type === "decl" ? { initialValue: initial.value } : {}),
  };
}

export function auditTokens(configPath: string) {
  const config = resolve(configPath);
  const manifest = readManifest(config);
  const { sourceRoot, inputs, externalImports } = manifest;
  const realRoot = realpathSync(sourceRoot);
  const show = (file: string) => relative(dirname(config), file).split(sep).join("/");
  const files = new Map<string, { firstPath: string; tree: Root }>();
  const imports: Import[] = [];
  const declarations: TokenDeclaration[] = [];
  const registrations: Registration[] = [];
  const active = new Map<string, string>();

  function localFile(specifier: string, base: string, at: string) {
    const file = resolve(base, specifier);
    if (!specifier || /^[a-z][a-z0-9+.-]*:/i.test(specifier) || isAbsolute(specifier)) {
      throw new Error(`${at}: expected a local stylesheet, found "${specifier}".`);
    }
    const outside = () => new Error(`${at}: "${specifier}" escapes sourceRoot.`);
    if (!within(sourceRoot, file)) throw outside();
    let physical: string;
    try {
      physical = realpathSync(file);
    } catch (error) {
      throw new Error(`${at}: cannot resolve stylesheet "${specifier}".`, { cause: error });
    }
    if (!within(realRoot, physical)) throw outside();
    if (!statSync(physical).isFile()) {
      throw new Error(`${at}: "${specifier}" is not a regular stylesheet file.`);
    }
    return { file, physical };
  }

  function visit(file: string, physical: string, at: string, ancestry: string[], via: Import[]) {
    const name = show(file);
    if (active.has(physical)) {
      throw new Error(`${at}: CSS import cycle: ${[...active.values(), name].join(" -> ")}.`);
    }
    let source = files.get(physical);
    if (!source) {
      source = { firstPath: name, tree: parse(readFileSync(physical, "utf8"), { from: physical }) };
      files.set(physical, source);
    }
    active.set(physical, name);
    walk(source.tree.nodes, file, ancestry, via);
    active.delete(physical);
  }

  function followImport(node: AtRule, file: string, scope: SourceScope) {
    const { ancestry, via, ...location } = scope;
    const at = `${location.file}:${location.line}:${location.column}`;
    const details = importParams(node, at);
    if (externalImports.has(details.specifier)) {
      imports.push({ ...location, ...details, external: true });
      return;
    }
    const target = localFile(details.specifier, dirname(file), at);
    const edge = { ...location, ...details, external: false, target: show(target.file) };
    imports.push(edge);
    visit(target.file, target.physical, at, ancestry, [...via, edge]);
  }

  function walk(nodes: ChildNode[], file: string, ancestry: string[], via: Import[]) {
    for (const node of nodes) {
      const start = node.source?.start;
      if (!start) continue;
      const scope = { ancestry, column: start.column, file: show(file), line: start.line, via };

      walkNode(node, file, scope);
    }
  }

  function walkNode(node: ChildNode, file: string, scope: SourceScope) {
    const { ancestry, via } = scope;
    switch (node.type) {
      case "decl": {
        const declaration = readDeclaration(node, scope, declarations.length + 1);
        if (declaration) declarations.push(declaration);
        break;
      }
      case "rule":
        walk(node.nodes, file, [...ancestry, node.selector], via);
        break;
      case "atrule": {
        if (node.name.toLowerCase() === "import") {
          followImport(node, file, scope);
          break;
        }
        if (!node.nodes) break;
        const registration = readRegistration(node, scope);
        if (registration) registrations.push(registration);
        const header = [`@${node.name}`, node.params].filter(Boolean).join(" ");
        walk(node.nodes, file, [...ancestry, header], via);
        break;
      }
    }
  }

  for (const input of inputs) {
    const { file, physical } = localFile(input, dirname(config), show(config));
    visit(file, physical, show(config), [], []);
  }

  const values = new Map<string, Set<string>>();
  const locations = new Map<string, Location & { property: string }>();
  for (const { property, value, file, line, column } of declarations) {
    if (!locations.has(property)) locations.set(property, { column, file, line, property });
    const distinct = values.get(property) ?? new Set<string>();
    distinct.add(value);
    values.set(property, distinct);
  }
  const registeredDefaults = new Set(
    registrations
      .filter(({ initialValue }) => initialValue !== undefined)
      .map(({ property }) => property),
  );
  const outsideReferences = declarations.flatMap(
    ({ file, line, column, property: from, references }) =>
      references
        .filter(({ property }) => !values.has(property) && !registeredDefaults.has(property))
        .map((reference) => ({ column, file, from, line, ...reference })),
  );
  return {
    counts: {
      declarations: declarations.length,
      files: files.size,
      multipleValues: [...values.values()].filter((distinct) => distinct.size > 1).length,
      properties: values.size,
    },
    declarations,
    files: [...files.values()].map(({ firstPath }) => firstPath),
    imports,
    registrations,
    ...checkOwnership(manifest, locations, outsideReferences),
  };
}
