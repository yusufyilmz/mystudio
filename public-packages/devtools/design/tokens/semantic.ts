import type { TokenDeclaration } from "./audit.ts";
import { sRgb } from "./convert.ts";

type Declaration = Pick<TokenDeclaration, "ancestry" | "property" | "value">;
type Color = ReturnType<typeof sRgb>;
type ColorToken = {
  $type: "color";
  $value: string | Color;
  $extensions?: Record<string, { expression: string }>;
};

export const semanticResolverFile = "themes.resolver.json";

const modes = ["light", "dark"] as const;
type Mode = (typeof modes)[number];

function names(input: unknown, key: string, allowEmpty = false): string[] {
  if (
    !Array.isArray(input) ||
    (!allowEmpty && !input.length) ||
    !input.every((v) => typeof v === "string" && /^[a-z][a-z0-9-]*$/.test(v)) ||
    new Set(input).size !== input.length
  )
    throw new Error(`Invalid or duplicate semantic ${key}.`);
  return input;
}

function readSpec(input: unknown) {
  if (!input || typeof input !== "object") throw new Error("Missing semantic profile.");
  const spec = input as Record<string, unknown>;
  const themes = names(spec.themes, "themes");
  const roles = names(spec.roles, "roles");
  const inherited = names(spec.inherited, "inherited roles", true);
  const brands = names(spec.brands, "brands");
  const brandRoles = names(spec.brandRoles, "brand roles");
  const { scopes, brandScope } = spec;
  if (
    !Array.isArray(scopes) ||
    !scopes.length ||
    !scopes.every((s) => typeof s === "string" && s.trim()) ||
    typeof brandScope !== "string" ||
    !brandScope.includes("{brand}") ||
    brands.includes("none") ||
    [...brandRoles, ...inherited].some((role) => !roles.includes(role))
  ) {
    throw new Error("Invalid semantic scopes or role mapping.");
  }
  return { brandRoles, brandScope, brands, inherited, roles, scopes: scopes as string[], themes };
}

// Only expand lists of literal theme attributes. Keep :where(), specificity and
// source ordering explicit in the manifest instead of guessing at the cascade.
function selectors(ancestry: string[]) {
  const selector = ancestry.join(" ").replace(/\s+/g, " ").trim();
  const list = /:is\(\s*(\[data-theme="[\w-]+"\](?:,\s*\[data-theme="[\w-]+"\])+)\s*\)/.exec(
    selector,
  );
  return list?.[1] ? list[1].split(/,\s*/).map((s) => selector.replace(list[0], s)) : [selector];
}

function indexDeclarations(declarations: Declaration[]) {
  const layers = new Map<string, Map<string, string>>();
  for (const { ancestry, property, value } of declarations) {
    for (const selector of selectors(ancestry)) {
      let layer = layers.get(selector);
      if (!layer) {
        layer = new Map();
        layers.set(selector, layer);
      }
      layer.set(property, value);
    }
  }
  return layers;
}

function splitMode(raw: string, mode: Mode) {
  if (!raw.startsWith("light-dark(")) return raw;
  const branches = /^light-dark\(([^,]+),\s*([^,]+)\)$/.exec(raw);
  if (!branches) throw new Error(`Unsupported light-dark branches: ${raw}`);
  return (mode === "light" ? branches[1] : branches[2])!.trim();
}

function reference(value: string) {
  return /^var\(--([\w-]+)\)$/.exec(value)?.[1] ?? /^rgb\(var\(--([\w-]+)\)\)$/.exec(value)?.[1];
}

// Project only the reviewed two-stop formulas for a concrete scope. Keep the
// original CSS expression as metadata and never write a projection back to CSS.
function mix(raw: string, resolve: (value: string) => Color) {
  const match = /^color-mix\(in srgb,\s*([^,]+?)\s+([\d.]+)%,\s*([^,]+)\)$/.exec(raw);
  const weight = Number(match?.[2]) / 100;
  if (!match?.[1] || !match[3] || !Number.isFinite(weight) || weight > 1)
    throw new Error(`Unsupported color mix: ${raw}`);
  const left = resolve(match[1]);
  const right = match[3] === "transparent" ? undefined : resolve(match[3]);
  const a = left.alpha * weight;
  const b = (right?.alpha ?? 0) * (1 - weight);
  const alpha = a + b;
  const components = left.components.map((v, i) => {
    if (!alpha) return 0;
    if (!b) return v;
    return (v * a + (right?.components[i] ?? 0) * b) / alpha;
  });
  return { alpha, colorSpace: "srgb" as const, components };
}

export function computedColor(raw: string, mode: string | undefined) {
  if (mode !== "light" && mode !== "dark") throw new Error("Missing semantic color mode.");
  const value = splitMode(raw, mode);
  return value.startsWith("color-mix(") ? mix(value, sRgb) : sRgb(value);
}

function colorGroup(mode: Mode, values: Map<string, string>, roles: string[]) {
  const tokens = new Map<string, ColorToken>();
  const colors = new Map<string, Color>();
  const active = new Set<string>();
  function visit(name: string): Color {
    const cached = colors.get(name);
    if (cached) return cached;
    if (active.has(name)) throw new Error(`Cyclic color reference at --${name}.`);
    const raw = values.get(`--${name}`);
    if (!raw) throw new Error(`Missing color --${name}.`);
    active.add(name);
    const value = splitMode(raw, mode);
    const target = reference(value);
    const computed = target
      ? visit(target)
      : value.startsWith("color-mix(")
        ? mix(value, (stop) => {
            const ref = reference(stop);
            return ref ? visit(ref) : sRgb(stop);
          })
        : sRgb(value);
    const token: ColorToken = { $type: "color", $value: target ? `{${mode}.${target}}` : computed };
    if (raw !== value || value.startsWith("color-mix(") || value.startsWith("rgb(var(")) {
      token.$extensions = { "org.mystudio.css": { expression: raw } };
    }
    tokens.set(name, token);
    active.delete(name);
    colors.set(name, computed);
    return computed;
  }
  for (const name of roles) visit(name);
  return Object.fromEntries(tokens);
}

export function semanticResolver(input: unknown, declarations: Declaration[]) {
  const spec = readSpec(input);
  const layers = indexDeclarations(declarations);
  function source(choice: string, brand: boolean) {
    const groups = modes.map((mode) => {
      const values = new Map<string, string>();
      const scopes = brand ? [":root", spec.brandScope] : spec.scopes;
      for (const scope of scopes) {
        const selector = scope
          .replaceAll("{mode}", mode)
          .replaceAll(brand ? "{brand}" : "{theme}", choice);
        for (const [property, value] of layers.get(selector) ?? []) {
          const key = property.slice(2);
          if (scope === ":root" && spec.roles.includes(key) && !spec.inherited.includes(key))
            continue;
          if (brand && scope !== ":root" && !spec.brandRoles.includes(key)) continue;
          values.set(property, value);
        }
      }
      try {
        return [mode, colorGroup(mode, values, brand ? spec.brandRoles : spec.roles)] as const;
      } catch (error) {
        throw new Error(`${choice} ${mode}: ${(error as Error).message}`, { cause: error });
      }
    });
    return [Object.fromEntries(groups)];
  }
  const themes = Object.fromEntries(spec.themes.map((name) => [name, source(name, false)]));
  const brands = Object.fromEntries([
    ["none", []] as const,
    ...spec.brands.map((name) => [name, source(name, true)] as const),
  ]);
  const aliases = Object.fromEntries(
    modes.map((mode) => [
      mode,
      [
        {
          semantic: Object.fromEntries(
            spec.roles.map((name) => [name, { $type: "color", $value: `{${mode}.${name}}` }]),
          ),
        },
      ],
    ]),
  );
  return {
    $schema: "https://www.designtokens.org/schemas/2025.10/resolver.json",
    modifiers: {
      brand: { contexts: brands, default: "none" },
      mode: { contexts: aliases, default: "light" },
      theme: { contexts: themes, default: spec.themes[0] },
    },
    resolutionOrder: ["theme", "brand", "mode"].map((name) => ({ $ref: `#/modifiers/${name}` })),
    version: "2025.10",
  };
}
