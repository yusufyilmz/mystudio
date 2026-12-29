import { describe, expect, it } from "vitest";

import { convertValue } from "./convert.ts";
import { formatCssValue } from "./css-value.ts";
import { readTokenGroup, validateLiteralValue, validateTokens } from "./validate.ts";

const serif = 'Georgia, "Times New Roman", serif';
const dropShadow = "0 1px 2px rgb(0 0 0 / 0.15)";
const paths = new Map([["typography.font-serif", "--font-serif"]]);
const context = { pointer: "/shadow/small/$value", source: "fixture.tokens.json" };
const px = (value: number) => ({ unit: "px", value });
const shadow = {
  blur: px(2),
  color: { alpha: 0.15, colorSpace: "srgb", components: [0, 0, 0] },
  offsetX: px(0),
  offsetY: px(1),
  spread: px(0),
};

describe("fixed typography and shadows", () => {
  it("round-trips the literal serif stack in order, preserving generic serif and quoted font names", () => {
    const value = convertValue(serif, "fontFamily", "font-family", new Map());
    expect(value).toEqual(["Georgia", "Times New Roman", "serif"]);
    expect(formatCssValue(value, "font-family", paths)).toBe(serif);
    const withComma = convertValue(
      '"Example, Display", system-ui',
      "fontFamily",
      "font-family",
      new Map(),
    );
    expect(withComma).toEqual(["Example, Display", "system-ui"]);
    expect(formatCssValue(withComma, "font-family", paths)).toBe('"Example, Display", system-ui');
  });

  it("preserves inherited font family types, single names and aliases", () => {
    const collection = readTokenGroup(
      {
        component: {
          fallback: { $value: "{typography.font-serif}" },
        },
        typography: {
          $type: "fontFamily",
          "font-serif": { $value: ["Georgia", "Times New Roman", "serif"] },
          standalone: { $value: "Georgia" },
        },
      },
      { pointer: "", source: "fixture.tokens.json" },
    );
    const result = validateTokens(collection);
    expect(result.get("component.fallback")).toMatchObject({
      alias: "typography.font-serif",
      type: "fontFamily",
      value: ["Georgia", "Times New Roman", "serif"],
    });
    expect(result.get("typography.standalone")?.value).toBe("Georgia");
    expect(formatCssValue(result.get("component.fallback")?.authored, "font-family", paths)).toBe(
      "var(--font-serif)",
    );
    expect(
      convertValue(
        "var(--font-serif)",
        "fontFamily",
        "font-family",
        new Map([["--font-serif", "typography.font-serif"]]),
      ),
    ).toBe("{typography.font-serif}");
  });

  it("round-trips the exact fixed drop shadow, including fractional alpha", () => {
    const value = convertValue(dropShadow, "shadow", "drop-shadow", new Map());
    expect(value).toEqual(shadow);
    expect(validateLiteralValue("shadow", value, context)).toEqual(shadow);
    expect(formatCssValue(value, "drop-shadow", new Map())).toBe(dropShadow);
  });

  it("rejects incomplete or unrepresentable DTCG shadow data at the affected property", () => {
    const { spread: _spread, ...incomplete } = shadow;
    expect(() => validateLiteralValue("shadow", incomplete, context)).toThrow(
      /shadow\/small\/\$value\/spread/,
    );
    const { alpha: _alpha, ...incompleteColor } = shadow.color;
    expect(() =>
      validateLiteralValue("shadow", { ...shadow, color: incompleteColor }, context),
    ).toThrow(/\/color\/alpha/);
    expect(() =>
      formatCssValue({ ...shadow, color: incompleteColor }, "drop-shadow", new Map()),
    ).toThrow(/\/color\/alpha/);
    expect(() => formatCssValue({ ...shadow, spread: px(1) }, "drop-shadow", new Map())).toThrow(
      /spread/,
    );
    expect(() => formatCssValue({ ...shadow, inset: true }, "drop-shadow", new Map())).toThrow(
      /inset/,
    );
    expect(() =>
      validateLiteralValue("shadow", { ...shadow, blur: { unit: "deg", value: 2 } }, context),
    ).toThrow(/\/blur\/unit/);
  });

  it("keeps dynamic fallback, responsive length and live shadow functions outside the supported subset", () => {
    expect(() =>
      convertValue('var(--host, "Geist"), sans-serif', "fontFamily", "font-family", new Map()),
    ).toThrow(/font/i);
    expect(() => convertValue('"serif"', "fontFamily", "font-family", new Map())).toThrow(
      /generic/i,
    );
    expect(() => convertValue("Georgia, ", "fontFamily", "font-family", new Map())).toThrow(
      /font/i,
    );
    expect(() =>
      convertValue("clamp(2rem, 4vw, 3rem)", "dimension", "preserve-unit", new Map()),
    ).toThrow(/dimension/i);
    expect(() =>
      convertValue("0 1deg 2px rgb(0 0 0 / 0.15)", "shadow", "drop-shadow", new Map()),
    ).toThrow(/shadow/i);
    expect(() => convertValue("0 1px 2px rgb(0 0 0)", "shadow", "drop-shadow", new Map())).toThrow(
      /shadow/i,
    );
    expect(() =>
      convertValue(
        "0 1px 2px rgb(from var(--primary) r g b / 0.15)",
        "shadow",
        "drop-shadow",
        new Map(),
      ),
    ).toThrow(/shadow/i);
  });
});
