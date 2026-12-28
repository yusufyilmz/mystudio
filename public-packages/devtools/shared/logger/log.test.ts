import { stripVTControlCharacters } from "node:util";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createCliLogger,
  logStep,
  logSuccess,
  resetCliLogOnce,
  supportsColor,
  writeJson,
} from "./log.ts";

function capture(isTTY = false) {
  const lines: string[] = [];
  return { isTTY, lines, write: (text: string) => lines.push(text) };
}

describe("CLI logging", () => {
  beforeEach(() => {
    for (const key of ["FORCE_COLOR", "NO_COLOR", "TERM"]) vi.stubEnv(key, undefined);
    resetCliLogOnce();
  });

  afterEach(() => vi.unstubAllEnvs());

  it("colors JSON keys and values separately while preserving the serialized data", () => {
    const stream = capture(true);
    const value = { boolean: true, nothing: null, number: -4.25e-8, 'quote"\\': 'Türkçe "\\" 🌿' };
    writeJson(value, { display: {}, stream });
    const [json] = stream.lines;
    expect(json).toContain('\x1b[36m"quote');
    expect(json).toContain('\x1b[32m"Türkçe');
    expect(stripVTControlCharacters(json!)).toBe(`${JSON.stringify(value, null, 2)}\n`);
  });

  it("leaves strict JSON uncolored by default, even on a TTY", () => {
    const stream = capture(true);
    writeJson({ result: 1 }, { stream });
    expect(stream.lines).toEqual(['{\n  "result": 1\n}\n']);
    expect(() => writeJson(undefined, { stream })).toThrow(TypeError);
  });

  it("keeps JSON pipes clean under FORCE_COLOR and honors an explicit override", () => {
    vi.stubEnv("FORCE_COLOR", "1");
    const stream = capture();
    writeJson({ result: 1 }, { display: {}, pretty: false, stream });
    writeJson({ result: 1 }, { display: { colorEnabled: true }, pretty: false, stream });
    vi.stubEnv("NO_COLOR", "1");
    writeJson({ result: 1 }, { display: { colorEnabled: true }, pretty: false, stream });
    expect(stream.lines[0]).toBe('{"result":1}\n');
    expect(stream.lines[1]).toContain("\x1b[");
    expect(stream.lines[2]).toBe(stream.lines[0]);
  });

  it("shares automatic and explicit color precedence", () => {
    const tty = capture(true);
    expect(supportsColor(tty)).toBe(true);
    expect(supportsColor(capture())).toBe(false);
    vi.stubEnv("FORCE_COLOR", "0");
    expect(supportsColor(tty)).toBe(false);
    expect(supportsColor(tty, true)).toBe(true);
    vi.stubEnv("TERM", "dumb");
    vi.stubEnv("FORCE_COLOR", "1");
    expect(supportsColor(tty)).toBe(false);
    expect(supportsColor(tty, false)).toBe(false);
  });

  it("logs native records, preserves formatting and safely serializes metadata once", () => {
    const stream = capture();
    const log = createCliLogger({ category: "test", format: "json", once: true, stream });
    log.warn({ file: "a.ts", line: 4, message: "missing" });
    log.warn({ file: "a.ts", line: 4, message: "missing" });
    expect(stream.lines.map((line) => JSON.parse(line))).toEqual([
      { category: "test", level: "warn", message: "missing", metadata: { file: "a.ts", line: 4 } },
    ]);
    const shared = { amount: 10n };
    const cycle = { self: {} };
    cycle.self = cycle;
    const override = capture();
    log.info("File %s", "a.ts", { cycle, repeat: shared, shared, stream: override });
    expect(JSON.parse(override.lines[0]!)).toEqual({
      category: "test",
      level: "info",
      message: "File a.ts",
      metadata: {
        cycle: { self: "[Circular]" },
        repeat: { amount: "10n" },
        shared: { amount: "10n" },
      },
    });
  });

  it("treats a payload with a format field as ordinary data", () => {
    const stream = capture();
    createCliLogger({ format: "json", stream }).info({ format: "receipt", value: 42 });
    expect(JSON.parse(JSON.parse(stream.lines[0]!).message)).toEqual({
      format: "receipt",
      value: 42,
    });
  });

  it("emits clean AI warnings, complete steps and semantic success messages", () => {
    const stream = capture(true);
    const options = { category: "test", colorEnabled: true, format: "ai", stream } as const;
    createCliLogger(options).warn("\x1b[31mmissing\x1b[0m");
    logSuccess("saved", options);
    logStep(2, 3, "verify", options);
    expect(stream.lines).toEqual([
      "test warn: missing\n",
      "test info: saved\n",
      'test info: verify {"step":2,"total":3}\n',
    ]);
  });
});
