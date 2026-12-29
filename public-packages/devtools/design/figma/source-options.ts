import type { Command } from "commander";

import { designId } from "./api.ts";
import { fileKeyPattern, validId } from "./core/snapshot.ts";
import { UsageError } from "./report.ts";

export type SourceOptions = {
  snapshot?: string;
  file?: string;
  url?: string;
  node?: string | string[];
  version?: string;
  includeText?: boolean;
  includeVariables?: boolean;
};
export type Source =
  | { kind: "snapshot"; path: string; nodes: string[] }
  | { kind: "rest"; fileKey: string; nodes: string[]; version?: string };

export function sourceFlags(command: Command) {
  return command
    .option("--snapshot <path>", "Read a local Figma snapshot")
    .option("--file <key>", "Read from the Figma REST API")
    .option("--url <url>", "Read a Figma design link")
    .option("--node <id>", "Limit to a root node (repeat for explicit peers)", collectOption, [])
    .option("--version <id>", "Use an explicit historical version")
    .option("--include-text", "Include design text in a live read");
}

export function collectOption(value: string, previous: string[]) {
  return [...previous, value];
}

export function sourceSelection(options: SourceOptions): Source {
  const sources = [options.snapshot, options.file, options.url].filter(Boolean);
  if (sources.length !== 1)
    throw new UsageError("Supply exactly one of --snapshot, --file or --url.");
  const supplied = typeof options.node === "string" ? [options.node] : (options.node ?? []);
  const nodes = supplied.map((id) => (/^\d+-\d+$/.test(id) ? id.replace("-", ":") : id));
  if (
    nodes.length > 50 ||
    nodes.some((id) => !validId(id)) ||
    new Set(nodes).size !== nodes.length
  ) {
    throw new UsageError("Supply up to 50 distinct valid --node IDs.");
  }
  if (options.snapshot) {
    if (options.version || options.includeText) {
      throw new UsageError("The snapshot already determines its version and text coverage.");
    }
    return { kind: "snapshot", nodes, path: options.snapshot };
  }

  let version = options.version;
  let fileKey = options.file;
  if (options.url) {
    const url = URL.parse(options.url);
    fileKey = url ? designId(url) : undefined;
    if (!url || !fileKey) throw new UsageError("Use an HTTPS figma.com design URL.");
    for (const key of ["node-id", "version-id"]) {
      if (url.searchParams.getAll(key).length > 1)
        throw new UsageError("The Figma URL repeats a scope option.");
    }
    const urlNode = url.searchParams.get("node-id");
    if (urlNode !== null) {
      const node = urlNode.replace(/^(\d+)-(\d+)$/, "$1:$2");
      if (!validId(node) || (nodes.length && (nodes.length !== 1 || nodes[0] !== node))) {
        throw new UsageError("The URL node conflicts with --node or is invalid.");
      }
      if (!nodes.length) nodes.push(node);
    }
    const urlVersion = url.searchParams.get("version-id");
    if (urlVersion !== null) {
      if (!urlVersion || (version && version !== urlVersion)) {
        throw new UsageError("The URL version conflicts with --version or is invalid.");
      }
      version = urlVersion;
    }
  }
  if (
    !fileKey ||
    !fileKeyPattern.test(fileKey) ||
    (version !== undefined && !/^\d{1,40}$/.test(version))
  ) {
    throw new UsageError("Use a valid Figma file key and numeric version.");
  }
  return { fileKey, kind: "rest", nodes, version };
}
