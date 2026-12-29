import { globSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  API,
  type Checker,
  SymbolFlags,
  type Symbol as TsSymbol,
  type Type,
  TypeFlags,
} from "typescript/sync";

import type { Library } from "./generate.ts";

type Prop = Library[string]["props"][string];

// Only expose presentation and content. Routes, events, HTML and application state belong to the host.
const fields = new Set(
  `aria-label aria-invalid children title label subtitle description caption text placeholder helperText
   tooltip error disabled loading loadingLabel loadingHeading checked selected active required readOnly
   defaultValue defaultChecked value textarea rows multiline compact fullWidth open defaultOpen
   size variant state appearance layout density color tone intent emphasis align direction orientation
   weight truncate decoration transform shape rounded radius effect borderEffect hoverEffect pattern
   gradient borderAccent presentation heading message context metadata detail view mode initials note
   treatment composition textEffect overlay level withBackground wrap trend shiny leftLabel rightLabel
   surface lighting background motion interaction type unstyled imagePosition iconPosition
   icon startIcon endIcon prefix suffix leading trailing content body footer header actions
   badge avatar eyebrow count progress status position side alignItems justify gap padding`.split(
    /\s+/,
  ),
);

function masterIds(ui: string) {
  const result = new Map<string, Set<string>>();
  function add(name: string, url: string) {
    const id = /[?&]node-id=(\d+)-(\d+)/.exec(url);
    if (!name || !id) return;
    if (!result.has(name)) result.set(name, new Set());
    result.get(name)?.add(`${id[1]}:${id[2]}`);
  }
  for (const file of globSync("src/**/*.{figma.ts,figma.batch.json}", { cwd: ui })) {
    const data = readFileSync(resolve(ui, file), "utf8");
    if (file.endsWith(".json")) {
      for (const { component, url } of JSON.parse(data).components) add(component, url);
    } else {
      add(/^\/\/ component=(\w+)/m.exec(data)?.[1] ?? "", /^\/\/ url=(\S+)/m.exec(data)?.[1] ?? "");
    }
  }
  return result;
}

function parts(type: Type) {
  return type.isUnionType() ? type.getTypes() : [type];
}

function propKind(type: Type): Prop | undefined {
  const values = parts(type).filter((v) => !(v.flags & (TypeFlags.Nullable | TypeFlags.Never)));
  if (!values.length || values.some((v) => v.flags & TypeFlags.AnyOrUnknown)) return undefined;
  if (
    values.some((v) => v.isBooleanLiteralType() && v.value) &&
    values.some((v) => v.isBooleanLiteralType() && !v.value) &&
    values.every((v) => v.isBooleanLiteralType() || v.isStringLiteralType())
  )
    return "boolean";
  if (values.some((v) => v.flags & TypeFlags.String)) {
    if (values.some((v) => v.isObjectType() && v.getSymbol()?.name === "ReactElement"))
      return "node";
    return "string";
  }
  if (values.some((v) => v.flags & TypeFlags.Number)) return "number";
  // A preset can coexist with a structured custom value (e.g. gradient and motion).
  const literals = values.filter((v) => v.isStringLiteralType()).map((v) => v.value);
  return literals.length ? literals.sort() : undefined;
}

function readProps(checker: Checker, parameter: TsSymbol | undefined) {
  const props: Record<string, Prop> = {};
  const required: string[] = [];
  if (!parameter) return { props, required };
  const type = checker.getTypeOfSymbol(parameter);
  const candidates = new Map<string, TsSymbol>();
  for (const property of type.getProperties()) {
    if (!(property.flags & SymbolFlags.Optional)) required.push(property.name);
    candidates.set(property.name, property);
  }
  // The merged union omits branch-specific options such as Button's native disabled and loading.
  if (type.isUnionType()) {
    for (const branch of type.getTypes()) {
      for (const property of branch.getProperties()) {
        if (!candidates.has(property.name)) candidates.set(property.name, property);
      }
    }
  }
  const eligible = Array.from(candidates.values()).filter((p) => {
    if (!fields.has(p.name) && !/^show[A-Z]/.test(p.name)) return false;
    if (
      /^(?:title|content|prefix|color|pattern|type|wrap|direction|orientation|radius|transform|size|level)$/.test(
        p.name,
      ) &&
      p.declarations.every((d) => d.path.includes("/node_modules/"))
    )
      return false;
    if (p.name === "aria-invalid" && !candidates.has("value") && !candidates.has("checked"))
      return false;
    if (p.name === "defaultValue" && !candidates.has("value")) return false;
    if (p.name === "defaultChecked" && !candidates.has("checked")) return false;
    if (p.name === "children" && candidates.has("textarea")) return false;
    return true;
  });
  const types = checker.getTypeOfSymbol(eligible);
  for (const [i, t] of types.entries()) {
    if (!t) continue;
    const kind = propKind(t);
    const field = eligible[i]?.name;
    if (kind && field) props[field] = kind;
  }
  return { props, required: required.sort() };
}

/** Build only from actual public React exports, without executing UI code or Code Connect examples. */
export function buildComponents(root: string) {
  const ui = resolve(root, "public-packages/ui");
  const { exports, publishConfig } = JSON.parse(readFileSync(resolve(ui, "package.json"), "utf8"));
  const entries = new Map<string, string>();
  for (const [path, source] of Object.entries(exports)) {
    if (
      typeof source !== "string" ||
      !/\.tsx?$/.test(source) ||
      !Object.hasOwn(publishConfig.exports, path)
    )
      continue;
    const file = resolve(ui, source);
    if (!entries.has(file)) entries.set(file, `@mystudio/ui${path.slice(1)}`);
  }
  const ids = masterIds(ui);
  const components: Library = {};
  const api = new API({ cwd: ui });
  try {
    const { options } = api.parseConfigFile(resolve(ui, "tsconfig.json"));
    const program = api.createProgram([...entries.keys()], options);
    const { checker } = program.getProject();
    for (const [file, path] of entries) {
      const source = program.getSourceFile(file);
      const symbol = source && checker.getSymbolAtLocation(source);
      if (!symbol) throw new Error(`Missing component entry point: ${file}`);
      // The icons subpath also re-exports third-party glyphs. Keep only the library’s own exports.
      const symbols = checker
        .getExportsOfModule(symbol)
        .filter(
          (s) =>
            /^[A-Z]\w*$/.test(s.name) &&
            !s.name.endsWith("Props") &&
            !Object.hasOwn(components, s.name) &&
            s.declarations.some((d) => !d.path.includes("/node_modules/")),
        );
      const types = checker.getTypeOfSymbol(symbols);
      for (const [index, type] of types.entries()) {
        const name = symbols[index]?.name;
        const signature = type?.getCallSignatures()[0];
        if (!name || !signature) continue;
        const returns = checker.typeToString(checker.getReturnTypeOfSignature(signature));
        if (!/\b(?:Element|ReactElement|ReactNode|ReactPortal)\b/.test(returns)) continue;
        components[name] = {
          ids: [...(ids.get(name) ?? [])].sort(),
          path,
          ...readProps(checker, signature.getParameters()[0]),
        };
      }
    }
    return components;
  } finally {
    api.close();
  }
}
