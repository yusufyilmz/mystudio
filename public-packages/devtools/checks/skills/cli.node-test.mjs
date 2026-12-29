import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

describe("skill validation commands", () => {
  for (const args of [
    ["check", "skills"],
    ["skills", "validate"],
  ]) {
    it(`previews, fixes and rejects invalid input via ${args.join(" ")}`, (t) => {
      const cwd = fs.mkdtempSync(join(tmpdir(), "skills test "));
      t.after(() => fs.rmSync(cwd, { force: true, recursive: true }));
      const dir = join(cwd, ".agents/skills/valid");
      fs.mkdirSync(dir, { recursive: true });
      const file = join(dir, "SKILL.md");
      const original = '---\nname:   valid\ndescription: "Use $$ with $&"\n---\n# Example';
      fs.writeFileSync(file, original);
      const run = (...flags) =>
        spawnSync(
          process.execPath,
          [fileURLToPath(new URL("../../cli/index.ts", import.meta.url)), ...args, ...flags],
          { cwd, encoding: "utf8" },
        );
      const preview = run("--fix", "--dry-run");
      assert.equal(preview.status, 0, preview.stderr);
      assert.match(preview.stdout, /Would format \.agents\/skills\/valid\/SKILL\.md/);
      assert.equal(fs.readFileSync(file, "utf8"), original);
      const invalid = run("--root", join(cwd, "unknown"), "--json");
      assert.equal(invalid.status, 1, invalid.stderr);
      assert.equal(JSON.parse(invalid.stdout).findings[0].rule, "input");
      const ai = run("--root", join(cwd, "unknown"), "--ai");
      assert.equal(ai.status, 1, ai.stderr);
      assert.match(ai.stdout, /error \[input\]/);
      assert.equal(run("--fix").status, 0);
      assert.match(fs.readFileSync(file, "utf8"), /Use \$\$ with \$&/);
      assert.equal(run().status, 0);
      fs.appendFileSync(file, "\n[broken](missing.md)");
      assert.equal(run().status, 1);
    });
  }
});
