import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

const root = new URL("../", import.meta.url);
const read = (file) => readFileSync(new URL(file, root), "utf8");
const { exports: entries } = JSON.parse(read("package.json"));

describe("Code Connect public imports", () => {
  it("only generates paths available to consumers, including batch entries", () => {
    const invalid = [];
    const check = (file, path) => {
      if (!Object.hasOwn(entries, `./${path}`)) invalid.push(`${file}: ${path}`);
    };
    const files = globSync("src/**/*.figma.{ts,helpers.ts,batch.ts,batch.json}", { cwd: root });
    assert.ok(files.length > 0);
    for (const file of files) {
      const source = read(file);
      if (file.endsWith(".json")) {
        for (const entry of JSON.parse(source).components) check(file, entry.module);
        continue;
      }
      for (const [, path] of source.matchAll(/from ["']@mystudio\/ui\/([^"']+)["']/gu)) {
        if (file.endsWith(".batch.ts") && /^\$\{moduleName\}$/u.test(path)) continue;
        check(file, path);
      }
    }
    assert.deepEqual(invalid.sort(), []);
  });
});
