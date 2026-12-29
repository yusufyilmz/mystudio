import { describe, expect, it, vi } from "vitest";

import { printSecurityReport } from "./report.ts";
import type { SecurityReport } from "./scan.ts";

describe("security scan text report", () => {
  it("shows ten locations per rule and counts findings withheld or grouped", ({
    onTestFinished,
  }) => {
    const stdout = vi.spyOn(console, "log").mockImplementation(() => {});
    const stderr = vi.spyOn(console, "error").mockImplementation(() => {});
    onTestFinished(() => {
      stdout.mockRestore();
      stderr.mockRestore();
    });
    const warnings: SecurityReport["findings"] = Array.from({ length: 12 }, (_, index) => ({
      file: "synthetic.md",
      line: index + 1,
      message: "Synthetic warning.",
      rule: "example-warning",
      severity: "warning",
    }));

    printSecurityReport({
      audit: null,
      checked: 1,
      exitCode: 2,
      findings: [
        ...warnings,
        { file: "synthetic.md", message: "Notice.", rule: "example-info", severity: "info" },
      ],
      problems: ["Synthetic\nproblem"],
      skipped: 0,
      tools: [],
    });

    expect(stdout.mock.calls.filter(([level]) => level === "warning")).toHaveLength(10);
    expect(stdout).toHaveBeenCalledWith(
      "[example-warning] 2 more. Use --json to see all findings.",
    );
    expect(stdout).toHaveBeenCalledWith("info [example-info] 1 notices. Use --json for locations.");
    expect(stderr).toHaveBeenCalledExactlyOnceWith("Incomplete:", "Synthetic\\nproblem");
  });
});
