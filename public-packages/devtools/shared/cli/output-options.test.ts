import { describe, expect, it } from "vitest";

import { parseOutputArgs } from "./output-options.ts";

describe("global output options", () => {
  it.each([
    ["--format", "ai", "check", "unit"],
    ["--ai", "check", "unit"],
    ["check", "unit", "--ai"],
    ["check", "--format=ai", "unit"],
    ["check", "unit", "--format", "ai"],
  ])("routes %j with the same options", (...args) => {
    expect(parseOutputArgs(args)).toEqual({ args: ["check", "unit"], output: { format: "ai" } });
  });

  it("preserves the literal forwarding boundary", () => {
    expect(
      parseOutputArgs([
        "check",
        "--format",
        "ai",
        "unit",
        "--no-pretty",
        "--color",
        "--",
        "--format",
        "xml",
        "--pretty",
        "--json",
        "--ai",
      ]),
    ).toEqual({
      args: ["check", "unit", "--", "--format", "xml", "--pretty", "--json", "--ai"],
      output: { colorEnabled: true, format: "ai", pretty: false },
    });
  });

  it("leaves unspecified fields unset and accepts repeated matching flags", () => {
    expect(parseOutputArgs(["lookup", "Button"])).toEqual({
      args: ["lookup", "Button"],
      output: {},
    });
    expect(parseOutputArgs(["--pretty", "lookup", "--pretty"]).output).toEqual({ pretty: true });
  });

  it.each([
    ["check", "unit", "--format"],
    ["--format", "--color"],
    ["--format=xml"],
    ["--format", "json", "--format", "ai"],
    ["--json", "--ai"],
    ["--ai", "--format=json"],
    ["--json", "--format=text"],
    ["--pretty", "--no-pretty"],
    ["--color", "--no-color"],
  ])("rejects invalid or conflicting options %j", (...args) => {
    expect(() => parseOutputArgs(args)).toThrow();
  });

  it.each([[], ["src/file.ts"], ["--write"], ["--", "json"]])(
    "preserves the lint switch with arguments %j",
    (...paths) => {
      expect(parseOutputArgs(["check", "lint", "--format", ...paths])).toEqual({
        args: ["check", "lint", "--format", ...paths],
        output: {},
      });
    },
  );

  it("accepts JSON shorthand with pretty printing alongside the long form", () => {
    expect(parseOutputArgs(["--json", "lookup", "Button", "--pretty"])).toEqual({
      args: ["lookup", "Button"],
      output: { jsonAlias: true, pretty: true },
    });
    expect(parseOutputArgs(["check", "unit", "--json", "--format=json"])).toEqual({
      args: ["check", "unit"],
      output: { format: "json", jsonAlias: true },
    });
  });

  it("distinguishes both spellings when used together", () => {
    expect(
      parseOutputArgs(["--format", "json", "check", "--pretty", "lint", "--format", "src/file.ts"]),
    ).toEqual({
      args: ["check", "lint", "--format", "src/file.ts"],
      output: { format: "json", pretty: true },
    });
    expect(() => parseOutputArgs(["check", "lint", "--format=xml"])).toThrow();
  });
});
