import { realpathSync } from "node:fs";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";

import { auditTokens } from "./audit.ts";
import { readManifest } from "./manifest.ts";

export function recipeOutput(config: string) {
  const { recipes } = readManifest(config);
  if (recipes === undefined) return undefined;
  if (!recipes || typeof recipes !== "object" || Array.isArray(recipes)) {
    throw new Error("recipes must declare an output file and ordered groups.");
  }
  const { output, outputRoot = ".", groups } = recipes as Record<string, unknown>;
  if (
    typeof output !== "string" ||
    output !== basename(output) ||
    !/^[a-z-]+\.ts$/.test(output) ||
    typeof outputRoot !== "string" ||
    isAbsolute(outputRoot) ||
    !Array.isArray(groups)
  ) {
    throw new Error("recipes needs a local TypeScript filename, output root and ordered groups.");
  }
  const directory = realpathSync(resolve(dirname(config), outputRoot));
  const declarations = new Set(auditTokens(config).declarations.map(({ property }) => property));
  const entries = new Set<string>();
  const lines: string[] = [];
  for (const group of groups) {
    if (
      !Array.isArray(group) ||
      typeof group[0] !== "string" ||
      !group[0].trim() ||
      !Array.isArray(group[1])
    ) {
      throw new Error("Each recipe group needs a title and CSS property names.");
    }
    for (const property of group[1]) {
      if (
        typeof property !== "string" ||
        entries.has(property) ||
        !declarations.has(`--${property}`)
      ) {
        throw new Error(`Invalid, unknown or duplicate effect recipe --${property}.`);
      }
      entries.add(property);
      lines.push(`  [${JSON.stringify(group[0])}, ${JSON.stringify(property)}],`);
    }
  }
  if (!entries.size) throw new Error("The effect recipe index is empty.");
  return {
    content: `// Generated from the token manifest. Run pnpm generate:tokens.\nexport const effectRecipes = [\n${lines.join("\n")}\n] as const;\n`,
    path: join(directory, output),
  };
}
