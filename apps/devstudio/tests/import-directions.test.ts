import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const studioDomains = [
  "assistant",
  "billing",
  "calendar",
  "fitness",
  "jobs",
  "pageforge",
  "platform",
  "studio",
];
const lower = ["actions", "config", "env", "hooks", "lib", "providers", "stores", "types"];

describe.each([
  { app: "devstudio", domains: studioDomains },
  { app: "devportfolio", domains: ["platform", "portfolio"] },
])("$app import directions", ({ app, domains }) => {
  it("enforces the layer rules for aliases and relative imports", () => {
    const dir = mkdtempSync(join(tmpdir(), "studio-imports-"));
    const expected: string[] = [];
    let count = 0;
    try {
      copyFileSync(join(root, "biome.json"), join(dir, "biome.json"));
      for (const folder of [...domains.map((name) => `features/${name}`), "components", ...lower]) {
        const base = `apps/${app}/src/${folder}`;
        mkdirSync(join(dir, base), { recursive: true });
        function fixture(target: string, banned: boolean, suffix = ".ts") {
          const file = `${base}/fixture${String(count++)}${suffix}`;
          writeFileSync(join(dir, file), `import "${target}";\n`);
          if (banned) expected.push(file);
        }
        for (const target of [
          "app",
          "components",
          "lib",
          ...domains.map((name) => `features/${name}`),
        ]) {
          const banned =
            target === "app" ||
            (target === "components" && lower.includes(folder)) ||
            (target.startsWith("features/") && target !== folder);
          fixture(`@/${target}/item`, banned);
          fixture(`${"../".repeat(folder.split("/").length) + target}/item`, banned);
        }
        if (folder.startsWith("features/")) {
          for (const domain of domains) {
            fixture(`../${domain}/item`, folder !== `features/${domain}`);
          }
        }
        fixture("devportfolio/example", true);
        fixture("devstudio", true);
        fixture("@/app/item", false, ".test.ts");
        fixture("@/app/item", false, ".stories.tsx");
      }
      const result = spawnSync(
        join(root, "node_modules/.bin/biome"),
        [
          "lint",
          "--vcs-enabled=false",
          "--only=style/noRestrictedImports",
          "--reporter=json",
          "--max-diagnostics=none",
          `apps/${app}/src`,
        ],
        { cwd: dir, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
      );
      expect(result.stdout, result.stderr).toBeTruthy();
      const { summary, diagnostics } = JSON.parse(result.stdout);
      expect(summary.unchanged).toBe(count);
      expect(
        diagnostics.map((item: { location: { path: string } }) => item.location.path).sort(),
      ).toEqual(expected.sort());
    } finally {
      rmSync(dir, { force: true, recursive: true });
    }
  });
});
