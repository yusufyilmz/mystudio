import { defineConfig } from "tsdown";

// Each module stays a separate file: the CLI runs commands by path and the packed templates sit beside them.
export default defineConfig({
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
});
