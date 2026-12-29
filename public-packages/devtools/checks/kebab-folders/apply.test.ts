import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { project } from "../../agents/skills/fixture.ts";
import { applyRenamePlan } from "./apply.ts";

describe("applyRenamePlan", () => {
  it("writes edits at their original paths before a case-only rename", ({ onTestFinished }) => {
    const f = project();
    onTestFinished(f.cleanup);
    const file = f.write("FAQ/index.ts", 'import "./../FAQ/answer";');
    const destination = join(f.root, "faq");

    applyRenamePlan({
      edits: [{ file, next: 'import "./../faq/answer";' }],
      renames: [{ destination, directory: join(f.root, "FAQ"), nextName: "faq" }],
    });

    expect(readdirSync(f.root)).toEqual(["faq"]);
    expect(readFileSync(join(destination, "index.ts"), "utf8")).toBe('import "./../faq/answer";');
  });
});
