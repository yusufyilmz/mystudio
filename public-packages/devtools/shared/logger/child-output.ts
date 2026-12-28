import type { OutputOptions } from "./presentation.ts";

export const childOutputKey = "MYSTUDIO_DEVTOOLS_CHILD_OUTPUT";

function readChildOutput(): OutputOptions {
  const serialized = process.env[childOutputKey];
  if (serialized === undefined) return {};
  delete process.env[childOutputKey];
  try {
    const value: unknown = JSON.parse(serialized);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const { format, pretty, colorEnabled } = value as Record<string, unknown>;
    if (format !== undefined && format !== "text" && format !== "json" && format !== "ai")
      return {};
    if (pretty !== undefined && typeof pretty !== "boolean") return {};
    if (colorEnabled !== undefined && typeof colorEnabled !== "boolean") return {};
    return { colorEnabled, format, pretty };
  } catch {
    return {};
  }
}

/** Consumed by the child at startup, before it launches any tool of its own. */
export const childOutput = readChildOutput();
