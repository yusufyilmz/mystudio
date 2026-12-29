import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { resolveTokens } from "./resolve.ts";

function input(root: string, tokens: object) {
  const file = join(root, "input.resolver.json");
  writeFileSync(
    file,
    JSON.stringify({
      resolutionOrder: [{ $ref: "#/sets/base" }],
      sets: { base: { sources: [tokens] } },
      version: "2025.10",
    }),
  );
  return file;
}

describe("the supported DTCG subset", () => {
  it.for([
    [
      { roles: { bad: { $value: "{other.missing}" } } },
      /sources\/0\/roles\/bad\/\$value.*other\.missing/,
    ],
    [
      {
        roles: {
          amount: { $type: "number", $value: 1 },
          bad: { $type: "dimension", $value: "{roles.amount}" },
        },
      },
      /sources\/0\/roles\/bad\/\$value.*dimension.*number/,
    ],
    [
      {
        roles: { first: { $value: "{roles.second}" }, second: { $value: "{roles.first}" } },
      },
      /sources\/0\/roles\/first\/\$value.*circular.*roles\.first.*roles\.second/i,
    ],
    [
      {
        roles: { bad: { $type: "dimension", $value: { unit: "deg", value: 0 } } },
      },
      /sources\/0\/roles\/bad\/\$value\/unit.*px.*rem/,
    ],
    [
      {
        roles: { bad: { $type: "duration", $value: { unit: "px", value: 1 } } },
      },
      /sources\/0\/roles\/bad\/\$value\/unit.*ms.*s/,
    ],
    [
      {
        roles: { bad: { $type: "cubicBezier", $value: [0, -0.5, 1.01, 1.1] } },
      },
      /sources\/0\/roles\/bad\/\$value\/2.*0.*1/,
    ],
    [
      {
        roles: { bad: { $type: "color", $value: { colorSpace: "srgb", components: [1, 0, 0] } } },
      },
      /sources\/0\/roles\/bad\/\$value\/alpha/,
    ],
    [
      {
        roles: {
          bad: { $type: "color", $value: { alpha: 1, colorSpace: "srgb", components: [0, 1, 2] } },
        },
      },
      /sources\/0\/roles\/bad\/\$value\/components\/2/,
    ],
    [
      {
        roles: {
          bad: { $type: "color", $value: { alpha: 1, colorSpace: "oklch", components: [0, 1, 0] } },
        },
      },
      /sources\/0\/roles\/bad\/\$value\/colorSpace.*srgb/,
    ],
    [{ roles: { bad: { $value: 0 } } }, /sources\/0\/roles\/bad\/\$type/],
    [
      { roles: { "role.with.dot": { $type: "number", $value: 0 } } },
      /sources\/0\/roles\/role\.with\.dot/,
    ],
    [{ roles: { $invalid: { $type: "number", $value: 0 } } }, /sources\/0\/roles\/\$invalid/],
    [{ roles: { $extends: "{foundation}" } }, /sources\/0\/roles\/\$extends.*unsupported/i],
  ] as const)(
    "rejects an invalid token with a source pointer (%#)",
    ([value, message], { onTestFinished }) => {
      const root = mkdtempSync(join(tmpdir(), "dtcg-invalid-"));
      onTestFinished(() => rmSync(root, { force: true, recursive: true }));
      expect(() => resolveTokens(input(root, value))).toThrow(message);
    },
  );

  it("rejects duplicated decoded JSON keys and numbers outside the finite range", ({
    onTestFinished,
  }) => {
    const root = mkdtempSync(join(tmpdir(), "dtcg-json-"));
    onTestFinished(() => rmSync(root, { force: true, recursive: true }));
    const file = input(root, { colors: { $type: "number", example: { $value: 0 } } });
    writeFileSync(
      join(root, "duplicate.json"),
      '{"roles":{"a":{"$type":"number","$value":0},"\\u0061":{"$type":"number","$value":1}}}',
    );
    writeFileSync(
      file,
      JSON.stringify({
        resolutionOrder: [{ name: "base", sources: [{ $ref: "./duplicate.json" }], type: "set" }],
        version: "2025.10",
      }),
    );
    expect(() => resolveTokens(file)).toThrow(/duplicate\.json:\d+:\d+.*duplicate JSON key/i);
    writeFileSync(join(root, "duplicate.json"), '{"example":{"$type":"number","$value":1e999}}');
    expect(() => resolveTokens(file)).toThrow(/duplicate\.json#\/example\/\$value.*finite/);
  });

  it("fails on pointers, reference cycles, unsupported URLs, symlink escapes, and invalid defaults", ({
    onTestFinished,
  }) => {
    const root = mkdtempSync(join(tmpdir(), "dtcg-paths-"));
    const outside = mkdtempSync(join(tmpdir(), "dtcg-outside-"));
    onTestFinished(() => {
      rmSync(root, { force: true, recursive: true });
      rmSync(outside, { force: true, recursive: true });
    });
    const file = join(root, "input.resolver.json");
    const write = (data: object) =>
      writeFileSync(file, JSON.stringify({ version: "2025.10", ...data }));
    const set = (ref: string) => ({
      resolutionOrder: [{ $ref: "#/sets/base" }],
      sets: { base: { sources: [{ $ref: ref }] } },
    });
    write({ resolutionOrder: [{ $ref: "#/sets/bad~2escape" }] });
    expect(() => resolveTokens(file)).toThrow(/resolutionOrder\/0\/\$ref.*JSON Pointer/);
    write({ resolutionOrder: [{ $ref: "#/sets/missing" }] });
    expect(() => resolveTokens(file)).toThrow(/resolutionOrder\/0\/\$ref.*missing/);
    write(set("#/sets/base"));
    expect(() => resolveTokens(file)).toThrow(/sets\/base\/sources\/0\/\$ref.*circular/i);
    write(set("https://example.test/tokens.json"));
    expect(() => resolveTokens(file)).toThrow(/sets\/base\/sources\/0\/\$ref.*local/);
    write(set("../outside.json"));
    expect(() => resolveTokens(file)).toThrow(/sets\/base\/sources\/0\/\$ref.*escapes/);
    writeFileSync(join(outside, "tokens.json"), "{}");
    symlinkSync(join(outside, "tokens.json"), join(root, "link.json"));
    write(set("./link.json"));
    expect(() => resolveTokens(file)).toThrow(/sets\/base\/sources\/0\/\$ref.*escapes/);
    write({
      modifiers: { mode: { contexts: { light: [] }, default: "dark" } },
      resolutionOrder: [{ $ref: "#/modifiers/mode" }],
    });
    expect(() => resolveTokens(file)).toThrow(/modifiers\/mode\/default.*dark/);
  });
});
