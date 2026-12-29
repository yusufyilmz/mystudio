import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

describe("@mystudio/figma", () => {
  it("uses the same name when imported and relaunched", () => {
    const manifest = JSON.parse(
      readFileSync(resolve(import.meta.dirname, "manifest.json"), "utf8"),
    );
    expect(manifest).toMatchObject({
      main: "code.js",
      name: "@mystudio/figma",
      relaunchButtons: [{ name: "@mystudio/figma" }],
      ui: "ui.html",
    });
  });

  it("runs the standalone Figma sandbox and panel tests", () => {
    // Keep the native Node runner so the plugin can also be tested without Vitest.
    execFileSync(process.execPath, ["--test", "*.test.cjs"], { cwd: import.meta.dirname });
  });
});
