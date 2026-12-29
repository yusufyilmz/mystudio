import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { compile } from "@tailwindcss/node";

import { motionDurations, motionEasings } from "@mystudio/ui/motion";

import { appearanceAttributes, cleanThemePreferences, effectOptions } from "../theme/variables";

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

  it("keeps the public CSS and motion entry points and the saved appearance contract", async () => {
    const foundation = await readFile(
      new URL(import.meta.resolve("@mystudio/ui/foundation.css")),
      "utf8",
    );
    const tokens = await readFile(new URL(import.meta.resolve("@mystudio/ui/tokens.css")), "utf8");
    expect(foundation).toContain('@import "./tokens/index.css"');
    expect(tokens).toContain('@import "./sizing/spacing.css"');
    expect(tokens).toContain('@import "./appearance/timing.css"');
    expect(motionDurations).toEqual({ base: 200, fast: 150, medium: 300, slow: 500, smooth: 400 });
    expect(motionEasings.emphasized).toEqual([0.34, 1.56, 0.64, 1]);

    const timing = await read("tokens/appearance/timing.css");
    expect(timing).toContain("--easing-emphasized: cubic-bezier(0.4, 0, 0.6, 1)");
    expect(timing).toContain('[data-ease="emphasized"] {\n  --ease-in-out: var(--easing-bouncy)');
    const spacing = await read("tokens/sizing/spacing.css");
    for (const legacy of ["cozy", "extra", "relaxed", "wide"]) {
      expect(spacing).toContain(`[data-spacing="${legacy}"]`);
      expect(cleanThemePreferences({ spacing: legacy })).toEqual({ spacing: "spacious" });
    }
    const saved = cleanThemePreferences({
      animation: "base",
      container: "medium",
      ease: "emphasized",
      "effect-duration-multiplier": "0",
      mode: "system",
      radius: "circle",
      theme: "studio",
      transition: "elastic",
    });
    expect(saved).toEqual({
      animation: "smooth",
      container: "medium",
      ease: "emphasized",
      "effect-duration-multiplier": "0",
      mode: "system",
      radius: "pill",
      theme: "studio",
      transition: "bouncy",
    });
    expect(appearanceAttributes(saved).attributes).toMatchObject({
      "data-container-size": "medium",
      "data-ease": "emphasized",
      "data-effect-duration-multiplier": "0",
    });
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
