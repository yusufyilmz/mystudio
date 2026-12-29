import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { link, lstat, open, realpath, rename, unlink } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";

import { Command, CommanderError } from "commander";

import { writeCommandReport } from "../../shared/logger/command-report.ts";
import type { SnapshotV1 } from "./core/snapshot.ts";

export class UsageError extends Error {}

export type Report = {
  status?: "ok" | "partial" | "error";
  scope?: unknown;
  coverage?: unknown;
  summary?: Record<string, unknown>;
  items?: readonly unknown[];
  warnings?: readonly string[];
  artifacts?: readonly string[];
  nextCursor?: string | null;
  nextCommand?: string;
};
export type OutputOptions = {
  output?: string;
  force?: boolean;
  limit?: string;
  cursor?: string;
};

const maxArtifactBytes = 32 * 1024 * 1024;

export function snapshotContext(snapshot: SnapshotV1) {
  return {
    coverage: snapshot.coverage,
    scope: {
      fileKey: snapshot.fileKey,
      historical: snapshot.historical ?? false,
      kind: snapshot.scope,
      revision: snapshot.revision,
      roots: snapshot.roots,
      source: snapshot.source,
    },
  };
}

export function boundedInteger(
  input: string | undefined,
  fallback: number,
  min: number,
  max: number,
) {
  if (input === undefined) return fallback;
  const value = Number(input);
  if (!/^\d+$/.test(input) || !Number.isSafeInteger(value) || value < min || value > max) {
    throw new UsageError(`Expected an integer between ${min} and ${max}.`);
  }
  return value;
}

export function pageItems<T>(items: readonly T[], options: OutputOptions, fingerprint: unknown) {
  const limit = boundedInteger(options.limit, 20, 1, 200);
  const scope = createHash("sha256").update(JSON.stringify(fingerprint)).digest("base64url");
  let offset = 0;
  if (options.cursor) {
    const match = /^(\d+)\.([\w-]{43})$/.exec(options.cursor);
    offset = Number(match?.[1]);
    if (
      match?.[2] !== scope ||
      !Number.isSafeInteger(offset) ||
      offset < 1 ||
      offset >= items.length
    ) {
      throw new UsageError("Cursor does not match the current Figma capture and filters.");
    }
  }
  const end = offset + limit;
  return {
    items: items.slice(offset, end),
    nextCursor: end < items.length ? `${end}.${scope}` : null,
  };
}

export async function readArtifact(path: string) {
  const absolute = resolve(path);
  const metadata = await lstat(absolute);
  if (
    !metadata.isFile() ||
    metadata.size > maxArtifactBytes ||
    (await realpath(absolute)) !== absolute
  ) {
    throw new Error("Use a regular Figma artifact up to 32 MiB without symlinks.");
  }
  const handle = await open(absolute, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const bytes = Buffer.alloc(metadata.size + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset);
      if (!bytesRead) break;
      offset += bytesRead;
    }
    if (offset !== metadata.size) throw new Error("Figma artifact changed while reading.");
    try {
      return JSON.parse(bytes.toString("utf8", 0, offset)) as unknown;
    } catch {
      throw new Error("The Figma artifact is not valid JSON.");
    }
  } finally {
    await handle.close();
  }
}

export async function writeArtifact(options: OutputOptions, data: unknown, raw = false) {
  if (!options.output) return [];
  const absolute = resolve(options.output);
  const parent = dirname(absolute);
  if ((await realpath(parent)) !== parent)
    throw new Error("Figma output cannot use symlinked directories.");
  const current = await lstat(absolute).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (current && (!current.isFile() || !options.force)) {
    throw new Error("Figma output already exists. Use --force with a regular file.");
  }
  const content = raw ? String(data) : JSON.stringify(data, null, 2);
  if (Buffer.byteLength(content) >= maxArtifactBytes)
    throw new Error("Figma output exceeds 32 MiB.");
  const temporary = join(parent, `.${basename(absolute)}.${crypto.randomUUID()}.tmp`);
  const handle = await open(temporary, "wx", 0o600);
  try {
    try {
      await handle.writeFile(`${content}\n`, "utf8");
    } finally {
      await handle.close();
    }
    if (current) await rename(temporary, absolute);
    else await link(temporary, absolute);
    return [options.output];
  } finally {
    await unlink(temporary).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
  }
}

export function figmaCommand(name: string, description: string) {
  return new Command(`devtools figma ${name}`)
    .description(description)
    .exitOverride()
    .configureOutput({ writeErr: () => {} });
}

export function outputFlags(command: Command, { page = false, artifact = false } = {}) {
  if (artifact)
    command
      .option("--output <path>", "Write a private artifact")
      .option("--force", "Replace a regular output file");
  if (page) {
    command
      .option(
        "--limit <count>",
        "Limit displayed items",
        (input: string) => {
          boundedInteger(input, 20, 1, 200);
          return input;
        },
        "20",
      )
      .option("--cursor <cursor>", "Continue the same report", (input: string) => {
        if (!/^\d+\.[\w-]{43}$/.test(input))
          throw new UsageError("Use a cursor returned by the same Figma command.");
        return input;
      });
  }
  return command;
}

function emit(name: string, report: Report) {
  const envelope = {
    artifacts: [],
    command: name,
    coverage: null,
    items: [],
    nextCursor: null,
    schemaVersion: 1,
    scope: null,
    status: "ok",
    summary: {},
    warnings: [],
    ...report,
  };
  if (writeCommandReport(envelope)) return;
  const safe = (value: string) =>
    stripVTControlCharacters(value).replace(/[\p{ASCII}&&\p{Cc}]/gv, " ");
  console.log(`Figma ${name} · ${envelope.status}`);
  for (const [label, value] of Object.entries(envelope.summary)) {
    console.log(safe(`${label}: ${JSON.stringify(value)}`));
  }
  for (const item of envelope.items) console.log(safe(JSON.stringify(item)));
  for (const warning of envelope.warnings) console.error(safe(warning));
  for (const path of envelope.artifacts) console.log(safe(path));
  if (report.nextCommand) console.log(safe(report.nextCommand));
}

export async function runFigma<T>(
  command: Command,
  action: (options: T) => Promise<Report> | Report,
) {
  const name = command.name().split(" ").at(-1) ?? "figma";
  try {
    await command
      .action(async (options: T) => {
        const report = await action(options);
        emit(name, report);
        if (report.status === "error") process.exitCode = 1;
      })
      .parseAsync();
  } catch (error) {
    if (error instanceof CommanderError && error.exitCode === 0) return;
    const message = error instanceof Error ? error.message : "Figma command failed.";
    emit(name, { status: "error", warnings: [message] });
    process.exitCode = error instanceof UsageError || error instanceof CommanderError ? 2 : 1;
  }
}
