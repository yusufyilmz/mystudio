import { parse } from "@babel/parser";

type Program = ReturnType<typeof parse>["program"];
type Node = {
  type: string;
  [key: string]: unknown;
};

type Scope = {
  parent?: Scope;
  hoists: boolean;
  bindsRequire: boolean;
};

export type Reference = {
  file: string;
  kind: "import" | "export" | "dynamic-import" | "require" | "type-import";
  specifier: string;
  start: number;
  end: number;
  line: number;
  column: number;
  quote: string;
  static: boolean;
};

export function parseModule(source: string, file: string) {
  return parse(source, {
    plugins: ["typescript", ...(/\.[jt]sx$/.test(file) ? ["jsx" as const] : [])],
    sourceType: "unambiguous",
  }).program;
}

function astNode(value: unknown): Node | undefined {
  if (!value || typeof value !== "object" || !("type" in value) || typeof value.type !== "string")
    return undefined;
  return value as Node;
}

function bindsRequire(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(bindsRequire);
  const node = astNode(value);
  switch (node?.type) {
    case "Identifier":
      return node.name === "require";
    case "ObjectPattern":
      return bindsRequire(node.properties);
    case "ArrayPattern":
      return bindsRequire(node.elements);
    case "ObjectProperty":
      return bindsRequire(node.value);
    case "AssignmentPattern":
      return bindsRequire(node.left);
    case "RestElement":
      return bindsRequire(node.argument);
    case "TSParameterProperty":
      return bindsRequire(node.parameter);
    default:
      return false;
  }
}

function hoistScope(scope: Scope): Scope {
  return scope.hoists || !scope.parent ? scope : hoistScope(scope.parent);
}

function shadowsRequire(scope?: Scope): boolean {
  return scope ? scope.bindsRequire || shadowsRequire(scope.parent) : false;
}

function callKind(node: Node): Reference["kind"] | undefined {
  const callee = astNode(node.callee);
  if (callee?.type === "Import") return "dynamic-import";
  if (callee?.type === "Identifier" && callee.name === "require") return "require";
  return undefined;
}

function moduleSource(node: Node):
  | {
      kind: Reference["kind"];
      value: unknown;
      static: boolean;
    }
  | undefined {
  switch (node.type) {
    case "ImportDeclaration":
      return {
        kind: node.importKind === "type" ? "type-import" : "import",
        static: true,
        value: node.source,
      };
    case "ExportNamedDeclaration":
    case "ExportAllDeclaration":
      return { kind: "export", static: true, value: node.source };
    case "ImportExpression":
      return { kind: "dynamic-import", static: false, value: node.source };
    case "CallExpression":
    case "OptionalCallExpression": {
      const kind = callKind(node);
      return kind && Array.isArray(node.arguments)
        ? { kind, static: false, value: node.arguments[0] }
        : undefined;
    }
    case "TSImportType": {
      const argument = astNode(node.source ?? node.argument ?? node.parameter);
      return {
        kind: "type-import",
        static: false,
        value: argument?.type === "TSLiteralType" ? argument.literal : argument,
      };
    }
    case "TSExternalModuleReference":
      return { kind: "require", static: false, value: node.expression };
    default:
      return undefined;
  }
}

export function collectReferences(
  program: Program,
  file: string,
  source: string,
): { references: Reference[]; dynamic: string[] } {
  const pending: { ref: Reference; scope: Scope; shadowable: boolean }[] = [];
  const dynamic: { fragment: string; scope: Scope; shadowable: boolean }[] = [];

  function record(node: Node, scope: Scope) {
    const candidate = moduleSource(node);
    if (!candidate) return;
    const value = astNode(candidate.value);
    const shadowable = callKind(node) === "require";
    const quasis =
      value?.type === "TemplateLiteral" && Array.isArray(value.quasis) ? value.quasis : [];
    const quasi = quasis.length === 1 ? astNode(quasis[0])?.value : undefined;
    const cooked = quasi as { cooked?: string } | undefined;
    const specifier = value?.type === "StringLiteral" ? value.value : cooked?.cooked;
    if (typeof specifier !== "string") {
      if (value && node.type !== "TSImportType")
        dynamic.push({
          fragment: source.slice(Number(value.start), Number(value.end)),
          scope,
          shadowable,
        });
      return;
    }
    if (!value || typeof value.start !== "number" || typeof value.end !== "number") return;
    const loc = value.loc as { start: { line: number; column: number } };
    pending.push({
      ref: {
        column: loc.start.column + 1,
        end: value.end,
        file,
        kind: candidate.kind,
        line: loc.start.line,
        quote: source.charAt(value.start),
        specifier,
        start: value.start,
        static: candidate.static,
      },
      scope,
      shadowable,
    });
  }

  function visit(value: unknown, parent: Scope): void {
    const node = astNode(value);
    if (!node) return;
    if (
      (node.type === "FunctionDeclaration" || node.type === "ClassDeclaration") &&
      bindsRequire(node.id)
    )
      parent.bindsRequire = true;
    const hoists = Array.isArray(node.params);
    const opensScope =
      hoists ||
      /^(?:BlockStatement|CatchClause|For(?:In|Of)?Statement|SwitchStatement|ClassExpression)$/.test(
        node.type,
      );
    const scope = opensScope
      ? { bindsRequire: bindsRequire(node.params ?? node.param ?? node.id), hoists, parent }
      : parent;
    if (node.type === "VariableDeclaration" && Array.isArray(node.declarations)) {
      if (node.declarations.some((declaration) => bindsRequire(astNode(declaration)?.id))) {
        const owner = node.kind === "var" ? hoistScope(scope) : scope;
        owner.bindsRequire = true;
      }
    }
    if (
      node.type === "ImportDeclaration" &&
      node.importKind !== "type" &&
      Array.isArray(node.specifiers) &&
      node.specifiers.some(
        (specifier) =>
          astNode(specifier)?.importKind !== "type" && bindsRequire(astNode(specifier)?.local),
      )
    )
      scope.bindsRequire = true;
    if (
      node.type === "TSImportEqualsDeclaration" &&
      node.importKind !== "type" &&
      bindsRequire(node.id)
    )
      scope.bindsRequire = true;
    record(node, scope);
    for (const [key, child] of Object.entries(node)) {
      if (key === "loc" || key.endsWith("Comments")) continue;
      if (Array.isArray(child)) {
        for (const item of child) visit(item, scope);
      } else visit(child, scope);
    }
  }

  visit(program, { bindsRequire: false, hoists: true });
  return {
    dynamic: dynamic
      .filter(({ scope, shadowable }) => !shadowable || !shadowsRequire(scope))
      .map(({ fragment }) => fragment),
    references: pending
      .filter(({ scope, shadowable }) => !shadowable || !shadowsRequire(scope))
      .map(({ ref }) => ref),
  };
}
