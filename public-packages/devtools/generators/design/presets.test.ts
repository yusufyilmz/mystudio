import { describe, expect, it } from "vitest";

import { parse } from "postcss";

import { renderPresets } from "./presets.ts";

const controls = [
  "allow-motion",
  "allow-parallax",
  "allow-pointer-effects",
  "allow-continuous",
  "duration-multiplier",
  "distance-multiplier",
];
const fields = [
  "glow-blur",
  "ambient-shadow-opacity",
  "glass-blur",
  "gradient-opacity",
  "border-width",
  "pattern-size",
  "motion-duration",
  "motion-easing",
  "motion-delay",
  "motion-stagger",
];
const source = `
  :root, [data-brand], [data-effect-intensity="balanced"] {
    --effect-glow-color: var(--primary);
  }
  ${["none", "subtle", "balanced", "expressive"]
    .map(
      (name, i) => `
    [data-effect-intensity="${name}"] {
      ${fields.map((field) => `--effect-${field}: var(--${field}-${name});`).join("\n")}
      --effect-spark-radius: ${i}px;
    }`,
    )
    .join("\n")}
  ${fields
    .map(
      (field) => `[data-effect-${field}] {
    --effect-${field}: attr(data-effect-${field} type(*), inherit);
  }`,
    )
    .join("\n")}
  :root { ${controls.map((name) => `--effect-${name}: 1;`).join("\n")} }
  @media (prefers-reduced-motion: reduce) {
    :root { ${controls.map((name) => `--effect-${name}: 0;`).join("\n")} }
  }
  @media (hover: none), (pointer: coarse) {
    :root { --effect-allow-pointer-effects: 0; }
  }
`;

describe("effect presets", () => {
  it("uses the authored aliases, new recipe variables and actual attribute overrides", () => {
    const { reference: raw, summary } = renderPresets(parse(source));
    const reference = raw.replace(/ +/g, " ");
    expect(summary).toContain("var(--glow-blur-balanced)");
    expect(reference).toContain("| `data-effect-motion-duration` | `var(--motion-duration-none)`");
    expect(reference).toContain("| `--effect-spark-radius` | `0px` | `1px` | `2px` | `3px` |");
    expect(reference.match(/var\(--primary\)/g)).toHaveLength(4);
    expect(reference).toContain("| `data-effect-allow-motion` | `1` | `0` | `1` |");
    expect(reference).toContain("| `data-effect-allow-pointer-effects` | `1` | `0` | `0` |");
  });

  it("rejects incomplete presets instead of silently inheriting balanced", () => {
    const missing = source.replace("--effect-glow-blur: var(--glow-blur-none);", "");
    expect(() => renderPresets(parse(missing))).toThrow(/glow-blur.*none/);
  });

  it("rejects missing categories and missing accessibility overrides", () => {
    expect(() => renderPresets(parse(source.replaceAll("pattern-size", "other")))).toThrow(
      /pattern/,
    );
    expect(() =>
      renderPresets(
        parse(
          source.replace("hover: none", "hover: hover").replace("pointer: coarse", "pointer: fine"),
        ),
      ),
    ).toThrow(/pointer-effects/);
    expect(() =>
      renderPresets(parse(source.replace("prefers-reduced-motion: reduce", "any-hover: hover"))),
    ).toThrow(/allow-motion/);
  });
});
