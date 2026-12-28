import { afterEach, describe, expect, it, vi } from "vitest";

import { createConsoleUI } from "./console-ui.ts";

describe("console UI output", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("preserves semantic data and keeps errors on the error stream", () => {
    const out: string[] = [];
    const err: string[] = [];
    const ui = createConsoleUI("check", {
      errorStream: { write: (line) => err.push(line) },
      format: "json",
      stream: { write: (line) => out.push(line) },
    });
    ui.start("Starting");
    ui.warning("Review");
    ui.issue({
      column: 8,
      file: "a.ts",
      line: 3,
      message: "Missing",
      rule: "sample",
      severity: "warning",
    });
    ui.details(["a.ts", "  warning sample: Missing"]);
    ui.diff("+new\n-old");
    ui.success("Saved");
    ui.error("Failed");
    const records = out.map((line) => JSON.parse(line));
    expect(records.map(({ message }) => message)).toEqual([
      "Starting",
      "Review",
      "Missing",
      "a.ts",
      "  warning sample: Missing",
      "+new",
      "-old",
      "Saved",
    ]);
    expect(records[2]).toMatchObject({
      category: "check",
      level: "warn",
      metadata: { column: 8, file: "a.ts", line: 3, rule: "sample", severity: "warning" },
    });
    expect(JSON.parse(err[0]!)).toEqual({ category: "check", level: "error", message: "Failed" });
  });

  it("honors forced color on a custom text stream and removes escapes from AI output", () => {
    vi.stubEnv("NO_COLOR", undefined);
    const out: string[] = [];
    const stream = { write: (line: string) => out.push(line) };
    createConsoleUI("check", { colorEnabled: true, stream }).detail("File: value");
    createConsoleUI("check", { colorEnabled: true, format: "ai", stream }).warning(
      "\x1b[31mReview\x1b[0m",
    );
    expect(out[0]).toContain("\x1b[");
    expect(out[1]).toBe("check warn: Review\n");
  });
});
