import { join } from "node:path";

import { auditTokens } from "../../tokens/audit.ts";

// Keep the runtime scales alongside the portable DTCG roles. These include
// density-independent spacing, scaled corners and the theme's text sizes.
const scales = new Set(["radius", "spacing", "shadow", "semantic", "border", "font-and-scale"]);

// Reviewed Figma bindings whose names differ from the CSS role.
const aliases = new Map([
  ["--accent", "controls/accent"],
  ["--background", "Brand/Light/background"],
]);

export function buildTokens(root: string): Record<string, string> {
  const { ownership, declarations } = auditTokens(
    join(root, "public-packages/ui/tokens/manifest.json"),
  );
  if (!ownership) throw new Error("Missing UI token ownership mappings.");

  // @theme inline defines utilities. It need not emit a CSS variable. Follow
  // only direct color aliases to their actual public, theme-aware property.
  const declared = new Set<string>();
  const colors = new Set<string>();
  for (const { ancestry, property, reset, value } of declarations) {
    if (reset) continue;
    if (!ancestry.some((scope) => scope.startsWith("@theme inline"))) declared.add(property);
    const role = property.replace(/^--color-/, "--");
    if (role !== property && value === `var(${role})`) colors.add(role);
  }

  const index = new Map<string, string | null>();
  function add(name: string, property: string) {
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!key) return;
    index.set(key, index.has(key) && index.get(key) !== property ? null : property);
  }

  for (const { property, path, disposition, family, context } of ownership) {
    if (disposition === "retired" || disposition === "external" || !declared.has(property))
      continue;
    if (!path && !colors.has(property) && !scales.has(family) && !scales.has(context)) continue;
    add(property, property);
    if (path) add(path, property);
    if (colors.has(property)) {
      for (const prefix of ["color", "colors", "semantic"]) add(prefix + property, property);
    }
    const alias = aliases.get(property);
    if (alias) add(alias, property);
  }
  return Object.fromEntries(
    [...index].filter((entry): entry is [string, string] => entry[1] !== null),
  );
}
