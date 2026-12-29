import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { project } from "../../agents/skills/fixture.ts";
import { buildRenamePlan } from "./plan.ts";

describe("buildRenamePlan", () => {
  it("plans children before parents and skips the executable when scanning for edits", ({
    onTestFinished,
  }) => {
    const f = project();
    onTestFinished(f.cleanup);
    const root = join(f.root, "src");
    const source = f.write("src/UserCard/IconSet/Badge.ts", "export {};");
    const original = 'import "./src/UserCard/IconSet/Badge";';
    const entry = f.write("cli.ts", original);
    const caller = f.write("index.ts", original);

    expect(buildRenamePlan(root, f.root, entry)).toEqual({
      edits: [{ file: caller, next: 'import "./src/user-card/icon-set/Badge";' }],
      renames: [
        {
          destination: join(root, "UserCard/icon-set"),
          directory: join(root, "UserCard/IconSet"),
          nextName: "icon-set",
        },
        {
          destination: join(root, "user-card"),
          directory: join(root, "UserCard"),
          nextName: "user-card",
        },
      ],
    });
    expect(existsSync(source)).toBe(true);
    expect(existsSync(join(root, "user-card"))).toBe(false);
    expect(readFileSync(caller, "utf8")).toBe(original);
  });

  it("rejects two planned directories with the same destination before any writes", ({
    onTestFinished,
  }) => {
    const f = project();
    onTestFinished(f.cleanup);
    const root = join(f.root, "src");
    const first = f.write("src/UserCard/index.ts", "export const first = 1;");
    const second = f.write("src/user_card/index.ts", "export const second = 2;");
    const original = 'import "./src/UserCard";\nimport "./src/user_card";';
    const caller = f.write("index.ts", original);

    expect(() => buildRenamePlan(root, f.root, join(f.root, "cli.ts"))).toThrow(
      /Kebab-case collision: .+ both become /,
    );
    expect(existsSync(first)).toBe(true);
    expect(existsSync(second)).toBe(true);
    expect(existsSync(join(root, "user-card"))).toBe(false);
    expect(readFileSync(caller, "utf8")).toBe(original);
  });
});
