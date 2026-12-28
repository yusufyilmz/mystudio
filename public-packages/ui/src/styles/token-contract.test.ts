import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { compile } from "@tailwindcss/node";

import { effectOptions } from "../theme/variables";

const styles = import.meta.dirname;
const read = (file: string) => readFile(resolve(styles, file), "utf8");

describe("theme token contracts", () => {
  it("resolves required references and requires fallback paint for resettable roles", () => {
    const report = JSON.parse(
      execFileSync(process.execPath, [resolve(styles, "../../scripts/audit-tokens.mjs")], {
        encoding: "utf8",
      }),
    );
    expect(report.unresolved).toEqual([]);
    expect(report.byKind.tokens).toBeGreaterThan(0);
    expect(report.byKind.source).toBeGreaterThan(0);
  });

  it("ships artwork defaults through the foundation and keeps marquee speed inheritable", async () => {
    const compiler = await compile(await read("foundation.css"), {
      base: styles,
      onDependency() {},
    });
    const output = compiler.build([
      "opacity-(--spotlight-visible)",
      "[transform:var(--surface-transform)]",
    ]);
    expect(output).toContain("--artwork-pattern-size: 20px;");
    expect(output).toContain("--artwork-pattern-opacity: 9%;");
    expect(output).toContain("--card-pattern-opacity: 35%;");
    expect(output).toContain("--surface-tilt: 3deg;");
    expect(output).toContain("--marquee-duration: 18s;");
    expect(output).not.toMatch(/\[data-marquee\]\s*\{[^}]*--marquee-duration:/);
    expect(output).toContain("opacity: var(--spotlight-visible)");
    expect(output).toContain("transform: var(--surface-transform)");
    expect(output).toContain("--artwork-pattern-size: var(--effect-pattern-size)");
    expect(output).toContain("--surface-tilt: var(--effect-motion-tilt)");
  });

  it("keeps every multiplier choice available without typed attr() and gates the marquee layout", async () => {
    const css = await read("tokens/effects/intensity.css");
    for (const key of ["effect-distance-multiplier", "effect-duration-multiplier"] as const) {
      for (const value of effectOptions[key]) {
        expect(css).toContain(`[data-${key}="${value}"]`);
      }
    }
    const marquee = await read("../effects/marquee/marquee.css");
    const guard = marquee.split('[data-slot="marquee"]:not(')[1]?.split(") {")[0] ?? "";
    for (const key of [
      "animation",
      "transition",
      "effect-allow-motion",
      "effect-allow-continuous",
      "effect-duration-multiplier",
    ]) {
      expect(guard.split(`[data-${key}=`), key).toHaveLength(3);
    }
  });
});
