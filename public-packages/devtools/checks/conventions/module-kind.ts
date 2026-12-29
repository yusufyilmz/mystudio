import type { parse } from "@babel/parser";

import { hookName } from "./check.ts";

type Program = ReturnType<typeof parse>["program"];
export type ModuleKind = "component" | "hook" | "module";

type Value = {
  type: string;
  id?: unknown;
  init?: unknown;
  name?: unknown;
  callee?: unknown;
  object?: unknown;
  property?: unknown;
  computed?: unknown;
};

function asValue(node: unknown): Value | undefined {
  if (!node || typeof node !== "object" || !("type" in node)) return undefined;
  return node as Value;
}

function nameOf(node: unknown): string {
  const name = asValue(node)?.name;
  return typeof name === "string" ? name : "";
}

function functionValue(node: Value | undefined) {
  return (
    node?.type === "FunctionDeclaration" ||
    node?.type === "ArrowFunctionExpression" ||
    node?.type === "FunctionExpression"
  );
}

function componentValue(name: string, value: Value | undefined, defaultExport = false) {
  if (name && !/^[A-Z]/.test(name)) return false;
  if (name && functionValue(value)) return true;
  if (value?.type !== "CallExpression") return false;
  const callee = asValue(value.callee);
  const wrapper =
    callee?.type === "MemberExpression" && !callee.computed
      ? nameOf(callee.property)
      : nameOf(callee);
  return (
    Boolean(name || defaultExport) && ["memo", "forwardRef", "createLucideIcon"].includes(wrapper)
  );
}

function exportedValues(program: Program) {
  const locals = new Map<string, Value | undefined>();
  const exported: { name: string; value?: Value; isDefault?: boolean }[] = [];

  function declarations(raw: unknown) {
    const node = asValue(raw);
    if (!node || node.type.startsWith("TS")) return [];
    if (node.type !== "VariableDeclaration") return [{ name: nameOf(node.id), value: node }];
    const declaration = raw as Extract<Program["body"][number], { type: "VariableDeclaration" }>;
    return declaration.declarations.map(({ id, init }) => ({
      name: nameOf(id),
      value: asValue(init),
    }));
  }

  for (const statement of program.body) {
    const raw = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    for (const { name, value } of declarations(raw)) if (name) locals.set(name, value);
  }
  for (const statement of program.body) {
    if (statement.type === "ExportAllDeclaration" && statement.exportKind !== "type") {
      exported.push({ name: "" });
    } else if (statement.type === "ExportDefaultDeclaration") {
      const node = asValue(statement.declaration);
      if (node?.type.startsWith("TS")) continue;
      const name = node?.type === "Identifier" ? nameOf(node) : nameOf(node?.id);
      exported.push({
        isDefault: true,
        name,
        value: node?.type === "Identifier" ? locals.get(name) : node,
      });
    } else if (statement.type === "ExportNamedDeclaration" && statement.exportKind !== "type") {
      exported.push(...declarations(statement.declaration));
      for (const specifier of statement.specifiers) {
        if (specifier.type === "ExportSpecifier" && specifier.exportKind === "type") continue;
        const local = specifier.type === "ExportSpecifier" ? nameOf(specifier.local) : "";
        const name = specifier.type === "ExportSpecifier" ? nameOf(specifier.exported) : "";
        exported.push({ name, value: statement.source ? undefined : locals.get(local) });
      }
    }
  }
  return exported;
}

/** Classify public runtime values. Private helpers and type-only exports do not determine the name. */
export function moduleKind(program: Program, file: string): ModuleKind {
  const exported = exportedValues(program);
  if (
    /\.[jt]sx$/.test(file) &&
    exported.some(({ name, value, isDefault }) => componentValue(name, value, isDefault))
  )
    return "component";
  return exported.length > 0 &&
    exported.every(({ name, value }) => hookName.test(name) && functionValue(value))
    ? "hook"
    : "module";
}
