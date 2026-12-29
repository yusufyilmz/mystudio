import { createHash } from "node:crypto";
import process from "node:process";
import { format, stripVTControlCharacters } from "node:util";

import { childOutput } from "./child-output.ts";
import { colorizeJson } from "./json-color.ts";
import type { OutputOptions } from "./presentation.ts";

const RESET = "\x1b[0m";
const colors = {
  added: "\x1b[32m",
  category: "\x1b[1;32m",
  cmd: "\x1b[36m",
  debug: "\x1b[2;37m",
  desc: "\x1b[2m",
  error: "\x1b[1;31m",
  info: "\x1b[36m",
  legacyLabel: "\x1b[1m",
  muted: "\x1b[2m",
  note: "\x1b[2m",
  removed: "\x1b[31m",
  section: "\x1b[1;33m",
  success: "\x1b[1;32m",
  title: "\x1b[1;36m",
  warning: "\x1b[1;33m",
} as const;
export type CliColorKey = keyof typeof colors;
export type CliColor = CliColorKey | (string & {});
export type CliStream = { isTTY?: boolean; write: (text: string) => unknown };
export type CliLogLevel = "log" | "info" | "debug" | "warn" | "error";
export type CliLoggerOptions = OutputOptions & {
  message?: string;
  category?: string;
  color?: CliColor;
  stream?: CliStream;
  once?: boolean;
  [key: string]: unknown;
};
export type CliLoggerConfig = Pick<
  CliLoggerOptions,
  "category" | "color" | "stream" | "once" | keyof OutputOptions
>;
export type CliLogMethod = {
  (options: CliLoggerOptions): void;
  (message?: unknown, ...optionalParams: unknown[]): void;
};

/** NO_COLOR wins; FORCE_COLOR=0 disables colors. Explicit settings win over TTY detection. */
export function supportsColor(
  stream: CliStream = process.stdout,
  override?: boolean,
  mode?: OutputOptions["format"],
): boolean {
  if (mode === "ai" || process.env.NO_COLOR !== undefined) return false;
  if (override !== undefined) return override;
  if (process.env.FORCE_COLOR === "0" || process.env.TERM === "dumb") return false;
  if (mode === "json" && !stream.isTTY) return false;
  return process.env.FORCE_COLOR !== undefined || Boolean(stream.isTTY);
}
export function logLine(text: string, color: CliColor, enabled = supportsColor()): string {
  if (!enabled) return text;
  const code = Object.hasOwn(colors, color) ? colors[color as CliColorKey] : color;
  // Restrict custom colors to SGR sequences rather than arbitrary terminal controls.
  // biome-ignore lint/suspicious/noControlCharactersInRegex: we want to match the exact sequence
  if (!/^(?:\x1b\[[0-9;]*m)+$/.test(code)) return text;
  return `${code}${text}${RESET}`;
}

/** Logging serializer: preserves repeated references; replaces only ancestor cycles. */
export function safeStringify(value: unknown, indent = 2): string {
  const ancestors: object[] = [];
  const errors = new WeakMap<Error, object>();
  return (
    JSON.stringify(
      value,
      function (this: unknown, _key, val: unknown) {
        if (typeof val === "bigint") return `${val}n`;
        if (val === null || typeof val !== "object") return val;
        while (ancestors.length && ancestors.at(-1) !== this) ancestors.pop();
        let converted: object = val;
        if (val instanceof Error) {
          const existing = errors.get(val);
          converted = existing ?? {
            ...val,
            message: val.message,
            name: val.name,
            stack: val.stack,
          };
          if (!existing) errors.set(val, converted);
        }
        if (ancestors.includes(converted)) return "[Circular]";
        ancestors.push(converted);
        return converted;
      },
      indent,
    ) ?? "undefined"
  );
}
function formatValue(value: unknown, pretty: boolean): string {
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.stack ?? `${value.name}: ${value.message}`;
  if (typeof value === "object" && value !== null) {
    try {
      return safeStringify(value, pretty ? 2 : 0);
    } catch {
      return format(value);
    }
  }
  return String(value);
}
function formatArgs(first: unknown, rest: unknown[], pretty: boolean): string {
  if (rest.length && typeof first === "string" && /%[sdjifoOc%]/.test(first)) {
    return format(first, ...rest);
  }
  return [first, ...rest].map((value) => formatValue(value, pretty)).join(" ");
}
const optionKeys = new Set([
  "message",
  "category",
  "color",
  "stream",
  "once",
  "pretty",
  "colorEnabled",
]);
function isOptions(value: unknown): value is CliLoggerOptions {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Error) &&
    Object.keys(value).some((key) => optionKeys.has(key))
  );
}
function normalize(input: unknown, args: unknown[], base: CliLoggerConfig): CliLoggerOptions {
  if (isOptions(input) && !args.length) return { ...base, ...input };
  const tail = args.at(-1);
  const opts = args.length && isOptions(tail) ? { ...base, ...tail } : { ...base };
  const values = args.length && isOptions(tail) ? args.slice(0, -1) : args;
  return {
    ...opts,
    message:
      input === undefined && !values.length
        ? ""
        : formatArgs(
            input,
            values,
            (opts.format ?? childOutput.format) !== "ai" &&
              (opts.pretty ?? childOutput.pretty) !== false,
          ),
  };
}
const levelColors: Record<CliLogLevel, CliColor> = {
  debug: "debug",
  error: "error",
  info: "info",
  log: "note",
  warn: "warning",
};
const logged = new Set<string>();
const MAX_ONCE_ENTRIES = 1000;
export function resetCliLogOnce(): void {
  logged.clear();
}
interface LogRecord {
  category?: string;
  level: CliLogLevel;
  message: string;
  metadata?: Record<string, unknown>;
}

function alreadyLogged(record: LogRecord): boolean {
  const key = createHash("sha256").update(safeStringify(record, 0)).digest("hex");
  if (logged.has(key)) return true;
  if (logged.size >= MAX_ONCE_ENTRIES) logged.delete(logged.values().next().value!);
  logged.add(key);
  return false;
}

function renderTextLog(
  { category, level, message, metadata }: LogRecord,
  { color, pretty }: CliLoggerConfig,
  enabled: boolean,
  badge: string,
): string {
  const messageColor =
    color ?? (level === "warn" || level === "error" ? levelColors[level] : undefined);
  const rendered = [
    category && logLine(`[${category}]`, color ?? "category", enabled),
    level !== "log" && logLine(level.toUpperCase(), color ?? levelColors[level], enabled),
    badge && logLine(badge, "success", enabled),
    messageColor ? logLine(message, messageColor, enabled) : message,
    metadata && safeStringify(metadata, pretty === false ? 0 : 2),
  ]
    .filter(Boolean)
    .join(" ");
  return enabled ? rendered : stripVTControlCharacters(rendered);
}

function writeLog(level: CliLogLevel, options: CliLoggerOptions, badge = ""): void {
  const {
    message = "",
    category,
    color,
    stream: configuredStream,
    once,
    pretty = childOutput.pretty,
    format: mode = childOutput.format === "ai" ? "ai" : undefined,
    colorEnabled = childOutput.colorEnabled,
    ...metadata
  } = options;
  // Preserve existing default routing. For progress, configure stream: process.stderr.
  const stream = configuredStream ?? (level === "error" ? process.stderr : process.stdout);
  const record = {
    category,
    level,
    message,
    ...(Object.keys(metadata).length > 0 && { metadata }),
  };
  if (once && alreadyLogged(record)) return;
  if (mode === "json") {
    const json = safeStringify(
      { ...record, message: stripVTControlCharacters(message) },
      (pretty ?? stream.isTTY) ? 2 : 0,
    );
    stream.write(`${displayJson(json, stream, { colorEnabled })}\n`);
    return;
  }
  if (mode === "ai") {
    const label = category ? `${category} ${level}` : level;
    const body = record.metadata ? `${message} ${safeStringify(metadata, 0)}` : message;
    stream.write(`${stripVTControlCharacters(`${label}: ${body}`).replace(/\s*\r?\n\s*/g, " ")}\n`);
    return;
  }
  const enabled = supportsColor(stream, colorEnabled);
  stream.write(`${renderTextLog(record, { color, pretty }, enabled, badge)}\n`);
}
function makeMethod(level: CliLogLevel, base: CliLoggerConfig = {}): CliLogMethod {
  return ((input?: unknown, ...args: unknown[]) =>
    writeLog(level, normalize(input, args, base))) as CliLogMethod;
}
export const cliLog = makeMethod("log");
export const logInfo = makeMethod("info");
export const logDebug = makeMethod("debug");
export const logWarn = makeMethod("warn");
export const logError = makeMethod("error");
export function createCliLogger(options: CliLoggerConfig = {}) {
  return {
    debug: makeMethod("debug", options),
    error: makeMethod("error", options),
    info: makeMethod("info", options),
    log: makeMethod("log", options),
    warn: makeMethod("warn", options),
  };
}
export function logSuccess(message: string, options: CliLoggerConfig = {}): void {
  writeLog("info", { ...options, message }, "✔");
}
export function logStep(
  stepNum: number,
  total: number,
  name: string,
  options: CliLoggerConfig = {},
): void {
  const mode = options.format ?? (childOutput.format === "ai" ? "ai" : undefined);
  if (mode === "json" || mode === "ai") {
    writeLog("info", { ...options, message: name, step: stepNum, total });
    return;
  }
  const stream = options.stream ?? process.stdout;
  const badge = logLine(
    `[${stepNum}/${total}]`,
    "title",
    supportsColor(stream, options.colorEnabled),
  );
  const message = supportsColor(stream, options.colorEnabled)
    ? name
    : stripVTControlCharacters(name);
  stream.write(` ${badge} ${message}... `);
}
function displayJson(json: string, stream: CliStream, options?: OutputOptions): string {
  const enabled =
    options?.format !== "ai" &&
    options !== undefined &&
    supportsColor(stream, options.colorEnabled, "json");
  return enabled ? colorizeJson(json) : json;
}

/** Strict JSON by default. Display options opt in to terminal highlighting. */
export function writeJson(
  value: unknown,
  {
    pretty,
    stream = process.stdout,
    display,
  }: { pretty?: boolean; stream?: CliStream; display?: OutputOptions } = {},
): void {
  const indent = display?.format !== "ai" && (pretty ?? display?.pretty ?? true) ? 2 : 0;
  const json = JSON.stringify(value, undefined, indent);
  if (json === undefined) throw new TypeError("Value cannot be represented as a JSON document");
  stream.write(`${displayJson(json, stream, display)}\n`);
}
