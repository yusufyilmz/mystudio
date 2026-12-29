import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { join } from "node:path";

import type { CatalogData } from "./capture.ts";
import { buildComponents } from "./components.ts";
import { buildTokens } from "./tokens.ts";

function source(filename: string) {
  return readFileSync(join(import.meta.dirname, filename), "utf8");
}

export function pluginSource(catalog: CatalogData) {
  // Figma's team editor accepts one TypeScript file, the local manifest one script.
  // The same modules run in both. No module loader or access to the repository at runtime.
  const modules = ["generate.ts", "capture.ts", "runtime.ts"].map((filename) =>
    source(filename)
      .replace(/^import \{[^}]+\} from "\.\/(?:capture|generate)\.ts";\s*/gm, "")
      .replace(/^export /gm, ""),
  );
  const manifest = JSON.parse(source("manifest.json"));
  const catalogLiteral = JSON.stringify(JSON.stringify(catalog));
  const ts = [
    ...modules,
    "figma.showUI(__html__, { width: 480, height: 590, themeColors: true });",
    "mount(figma, JSON.parse(" +
      catalogLiteral +
      "), " +
      JSON.stringify(manifest.relaunchButtons[0].command) +
      ");",
  ].join("\n");
  return { js: stripTypeScriptTypes(ts), ts };
}

export function buildPlugin(root: string, dir: string) {
  const { version } = JSON.parse(
    readFileSync(join(root, "public-packages/ui/package.json"), "utf8"),
  );
  const bundle = pluginSource({
    library: buildComponents(root),
    tokens: buildTokens(root),
    version,
  });
  mkdirSync(dir, { recursive: true });
  for (const name of ["manifest.json", "ui.html"])
    copyFileSync(join(import.meta.dirname, name), join(dir, name));
  writeFileSync(join(dir, "code.js"), bundle.js);
  return bundle.ts;
}
