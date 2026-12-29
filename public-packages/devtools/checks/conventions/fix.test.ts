import {
  chmodSync,
  linkSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { applyFixPlan } from "./fix.ts";
import { type FixPlan, readSnapshot } from "./plan-fixes.ts";

vi.mock("node:fs", { spy: true });

const roots: string[] = [];

function fixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "conventions-fix-")));
  roots.push(root);
  mkdirSync(join(root, "src"), { recursive: true });
  const from = "src/widget.test.ts";
  const to = "src/Widget.test.ts";
  const importer = "src/consumer.ts";
  const content = "export {};\n";
  const original = 'import "./widget.test";\n';
  const after = '"./Widget.test"';
  writeFileSync(join(root, from), content);
  writeFileSync(join(root, importer), original);
  chmodSync(join(root, importer), 0o744);
  const plan: FixPlan = {
    blocked: [],
    controls: new Map([["repo-cli.json", undefined]]),
    edits: [
      {
        after,
        before: '"./widget.test"',
        end: 22,
        file: importer,
        start: 7,
        target: to,
        value: "./Widget.test",
      },
    ],
    inputs: new Map([
      [importer, readSnapshot(root, importer)],
      [from, readSnapshot(root, from)],
    ]),
    moves: [{ from, to }],
    notes: [],
  };
  return {
    from,
    importer,
    names: () => readdirSync(join(root, "src")).sort(),
    original,
    plan,
    read: (file: string) => readFileSync(join(root, file), "utf8"),
    root,
    to,
  };
}

describe("convention fixes", () => {
  afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, { force: true, recursive: true });
  });

  it("renames a file whose name differs only in case and preserves file permissions", () => {
    const { root, plan, names, read, importer } = fixture();
    applyFixPlan(root, plan, () => undefined);
    expect(names()).toEqual(["Widget.test.ts", "consumer.ts"]);
    expect(read(importer)).toBe('import "./Widget.test";\n');
    expect(statSync(join(root, importer)).mode & 0o777).toBe(0o744);
  });

  it("restores names and bytes after verification fails", () => {
    const { root, plan, names, read, importer, original } = fixture();
    expect(() =>
      applyFixPlan(root, plan, () => {
        throw new Error("Verification failed");
      }),
    ).toThrow("Verification failed");
    expect(names()).toEqual(["consumer.ts", "widget.test.ts"]);
    expect(read(importer)).toBe(original);
  });

  it("rolls back an edited importer when installing a later case-only move fails", async () => {
    const { root, plan, names, read, importer, original } = fixture();
    const fs = await vi.importActual<typeof import("node:fs")>("node:fs");
    vi.mocked(linkSync)
      .mockImplementationOnce(fs.linkSync)
      .mockImplementationOnce(() => {
        throw new Error("Could not install moved file");
      });
    expect(() => applyFixPlan(root, plan, () => undefined)).toThrow("Could not install moved file");
    expect(names()).toEqual(["consumer.ts", "widget.test.ts"]);
    expect(read(importer)).toBe(original);
  });

  it("aborts on a stale file before any change", () => {
    const { root, plan, from, names, read, importer, original } = fixture();
    writeFileSync(join(root, from), "export const newer = true;");
    expect(() => applyFixPlan(root, plan, () => undefined)).toThrow("Source changed");
    expect(names()).toEqual(["consumer.ts", "widget.test.ts"]);
    expect(read(importer)).toBe(original);
  });

  it("rejects a newly occupied destination", () => {
    const { root, plan, from, names } = fixture();
    plan.moves = [{ from, to: "src/other.ts" }];
    writeFileSync(join(root, "src/other.ts"), "occupied");
    expect(() => applyFixPlan(root, plan, () => undefined)).toThrow("Destination changed");
    expect(names()).toEqual(["consumer.ts", "other.ts", "widget.test.ts"]);
  });

  it("rejects a source replaced by a symlink", () => {
    const { root, plan, from, importer, read, original } = fixture();
    rmSync(join(root, from));
    symlinkSync(importer.split("/")[1] ?? "", join(root, from));
    expect(() => applyFixPlan(root, plan, () => undefined)).toThrow("Unsafe symlink");
    expect(read(importer)).toBe(original);
  });

  it("leaves a concurrent edit intact when recovery cannot restore that file", () => {
    const { root, plan, from, importer, read } = fixture();
    expect(() =>
      applyFixPlan(root, plan, () => {
        writeFileSync(join(root, importer), "concurrent edit");
        throw new Error("Verification failed");
      }),
    ).toThrow("Recovery incomplete");
    expect(read(importer)).toBe("concurrent edit");
    expect(read(from)).toBe("export {};\n");
  });
});
