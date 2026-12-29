import { readFileSync } from "node:fs";

import { defineConfig } from "tsdown";

import { catalogMappings } from "./design/figma/core/catalog-mappings.ts";
import type { CatalogData } from "./design/figma/core/tsx-capture.ts";

const catalog = JSON.parse(
  readFileSync(new URL("./dist/design/figma/tsx-catalog.json", import.meta.url), "utf8"),
) as CatalogData;

// Each module stays a separate file: the CLI runs commands by path and the packed templates sit beside them.
export default defineConfig([
  {
    clean: false, // mystudio/pack/pack-templates.ts clears dist and copies assets before this build.
    deps: { neverBundle: [/^@mystudio\//, /^@internal\//] },
    dts: true,
    entry: [
      "**/*.ts",
      "!**/*.test.ts",
      "!**/*.fixtures.ts",
      "!**/vitest.config.ts",
      "!tsdown.config.ts",
      "!dist/**",
      "!node_modules/**",
      "!mystudio/**",
      // Built as a standalone Figma script with its own UI catalog by pack-templates.
      "!design/figma/tsx/**",
      "!design/figma/plugin/**",
      // The CLI runs testing/cli. Test configs and helpers are for this repository only.
      "!testing/*.config.ts",
      "!testing/{setup,shared}.ts",
      "!testing/support/**",
      "!testing/mocks/next-*.ts",
      "!agents/skills/fixture.ts",
    ],
    format: ["esm"],
    outDir: "dist",
    outExtensions: () => ({ dts: ".d.ts", js: ".js" }),
    platform: "node",
    unbundle: true,
  },
  {
    clean: false,
    define: { __MYSTUDIO_FIGMA_CODE_MAPPINGS__: JSON.stringify(catalogMappings(catalog.library)) },
    dts: false,
    entry: { code: "design/figma/plugin/main.ts" },
    format: ["iife"],
    outDir: "dist/design/figma/plugin",
    outputOptions: { entryFileNames: "code.js" },
    platform: "browser",
    target: "es2020",
  },
]);
