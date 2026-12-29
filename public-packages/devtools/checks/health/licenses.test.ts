import { describe, expect, it, vi } from "vitest";

import { checkLicenses, licenses } from "./licenses.ts";

const { execFileSync } = vi.hoisted(() => ({ execFileSync: vi.fn() }));
vi.mock(import("node:child_process"), () => ({ execFileSync }));

describe("health licenses", () => {
  it("flags unknown and unreviewed licenses in package order", () => {
    expect(
      licenses({
        MIT: [{ name: "a" }],
        "MIT AND GPL-3.0": [{ name: "z" }],
        Unknown: [{ name: "b" }],
      }).findings,
    ).toEqual(["b (Unknown)", "z (MIT AND GPL-3.0)"]);
  });

  it("reads license groups from pnpm and passes when they are all permissive", () => {
    execFileSync.mockReturnValueOnce(JSON.stringify({ MIT: [{ name: "a" }] }));

    expect(checkLicenses()).toMatchObject({
      findings: [],
      name: "check:licenses",
      status: "pass",
    });
    expect(execFileSync).toHaveBeenLastCalledWith(
      "pnpm",
      ["-r", "licenses", "list", "--json"],
      expect.objectContaining({ encoding: "utf8" }),
    );
  });
});
