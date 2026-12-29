import { setTimeout as delay } from "node:timers/promises";

export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Expected an object in Figma data.");
  }
  return value as Record<string, unknown>;
}

export function designId(url: URL) {
  if (
    !["https://www.figma.com", "https://figma.com"].includes(url.origin) ||
    url.username ||
    url.password
  )
    return undefined;
  return /^\/(?:design|file)\/([a-zA-Z0-9]+)(?:\/[^/]+)?\/?$/.exec(url.pathname)?.[1];
}

export function configuredFileId(input: string) {
  const url = URL.parse(input);
  const id = url && designId(url);
  if (!id || url.search || url.hash) {
    throw new Error("Set figma.fileUrl to a Figma design URL without a query or fragment.");
  }
  return id;
}

export function versionId(input: string, fileKey: string) {
  if (/^\d+$/.test(input)) return input;
  const url = URL.parse(input);
  const id = url?.searchParams.get("version-id");
  if (
    !url ||
    designId(url) !== fileKey ||
    url.searchParams.getAll("version-id").length !== 1 ||
    !id ||
    !/^\d+$/.test(id)
  ) {
    throw new Error("Use a numeric version ID or a version link for the configured Figma file.");
  }
  return id;
}

function readPage(data: Record<string, unknown>, releases: Map<string, number>) {
  if (!Array.isArray(data.versions)) throw new Error("Invalid Figma version history.");
  for (const entry of data.versions) {
    const { id, label, created_at } = record(entry);
    if (label !== "Components published") continue;
    const time = typeof created_at === "string" ? Date.parse(created_at) : Number.NaN;
    if (typeof id !== "string" || !/^\d+$/.test(id) || !Number.isFinite(time)) {
      throw new Error("Invalid publication metadata. Supply --from and --to.");
    }
    releases.set(id, time);
  }
  return data.pagination ? record(data.pagination).next_page : undefined;
}

export class PayloadError extends Error {}

export class CaptureBudgetError extends Error {
  constructor() {
    super("Figma capture reached its response budget. Narrow the scope with --node.");
  }
}

export class FigmaHttpError extends Error {
  readonly status: number;

  constructor(status: number, hint: string) {
    super(`Figma HTTP ${status}. ${hint}`);
    this.status = status;
  }
}

function retryDelay(value: string | null) {
  if (!value) return undefined;
  const ms = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now();
  return Number.isFinite(ms) ? Math.max(ms, 0) : undefined;
}

const maxResponseBytes = 16 * 1024 * 1024;
const maxCaptureBytes = 64 * 1024 * 1024;

async function boundedJson(response: Response, budget: { remaining: number }) {
  if (!response.body) throw new PayloadError("Figma returned an empty response.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  try {
    for (let result = await reader.read(); !result.done; result = await reader.read()) {
      const length = result.value.byteLength;
      bytes += length;
      budget.remaining -= length;
      if (budget.remaining < 0 || bytes > maxResponseBytes) {
        await reader.cancel().catch(() => undefined);
        if (budget.remaining < 0) throw new CaptureBudgetError();
        throw new PayloadError("Figma response too large.");
      }
      text += decoder.decode(result.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } finally {
    reader.releaseLock();
  }
}

function assertChildId(id: unknown, seen: Set<string>): asserts id is string {
  if (typeof id !== "string" || !id || id.includes(",") || seen.has(id)) {
    throw new Error("Invalid Figma child ID in split response.");
  }
}

function documentFor(nodes: Record<string, unknown>, id: string) {
  if (!nodes[id]) throw new Error(`Missing Figma node ${id} in split response.`);
  const document = record(record(nodes[id]).document);
  if (document.id !== id) throw new Error("Unexpected node in split Figma response.");
  return document;
}

export function figmaClient(
  fileKey: string,
  token: string,
  request = fetch,
  options: { signal?: AbortSignal; boundedCapture?: boolean; maxCaptureBytes?: number } = {},
) {
  if (!token.trim()) throw new Error("Set FIGMA_ACCESS_TOKEN or use two local JSON files.");
  if (!/^[a-zA-Z0-9]{1,128}$/.test(fileKey)) throw new Error("Invalid Figma file key.");
  const base = `https://api.figma.com/v1/files/${fileKey}`;
  const budget = { remaining: options.maxCaptureBytes ?? maxCaptureBytes };
  async function get(
    url: URL,
    retries = options.boundedCapture ? 2 : 0,
  ): Promise<Record<string, unknown>> {
    if (options.signal?.aborted) throw new Error("Figma capture cancelled.");
    if (options.boundedCapture && budget.remaining <= 0) throw new CaptureBudgetError();
    const timeout = AbortSignal.timeout(90_000);
    const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
    const response = await request(url, {
      headers: { "X-Figma-Token": token },
      redirect: "error",
      signal,
    }).catch(() => {
      if (options.signal?.aborted) throw new Error("Figma capture cancelled.");
      if (timeout.aborted) throw new PayloadError("Figma request timed out.");
      throw new Error(
        "Cannot reach api.figma.com. Check network access or use two local JSON files.",
      );
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      if (response.status === 413) throw new PayloadError("Figma response too large.");
      const retry = response.headers.get("retry-after");
      const wait = retryDelay(retry);
      if (retries && (response.status === 429 || [502, 503, 504].includes(response.status))) {
        const milliseconds =
          wait ?? (retry || response.status === 429 ? Number.POSITIVE_INFINITY : 250);
        if (milliseconds <= 2000) {
          await delay(milliseconds, undefined, { signal: options.signal }).catch(() => {
            throw new Error("Figma capture cancelled.");
          });
          return get(url, retries - 1);
        }
      }
      const hint =
        response.status === 429 && retry && /^\d+$/.test(retry)
          ? `Retry in ${retry} seconds.`
          : "Check file access, token scopes and version IDs.";
      throw new FigmaHttpError(response.status, hint);
    }
    try {
      const result = await (options.boundedCapture
        ? boundedJson(response, budget)
        : response.json());
      if (options.signal?.aborted) throw new Error("Figma capture cancelled.");
      return record(result);
    } catch (error) {
      if (options.signal?.aborted) throw new Error("Figma capture cancelled.");
      if (error instanceof PayloadError || error instanceof CaptureBudgetError) throw error;
      throw new PayloadError("Unreadable Figma response. Retry with --node for a smaller scope.");
    }
  }

  async function releases(): Promise<[string, string]> {
    const history = new URL(`${base}/versions`);
    const found = new Map<string, number>();
    const visited = new Set<string>();
    let url = history;
    while (visited.size < 5 && !visited.has(url.href)) {
      visited.add(url.href);
      const next = readPage(await get(url), found);
      if (found.size >= 2) {
        const sorted = [...found.keys()].sort((a, b) => found.get(b)! - found.get(a)!);
        return [sorted[1]!, sorted[0]!];
      }
      if (typeof next !== "string") break;
      const page = URL.parse(next, history);
      if (page?.origin !== history.origin || page.pathname !== history.pathname) break;
      // Only carry the query over. Never send credentials to a provider-supplied host.
      url = new URL(history.href);
      url.search = page.search;
    }
    throw new Error(
      "Could not identify two 'Components published' entries. Supply --from and --to.",
    );
  }

  async function fetchNodes(version: string, id: string, shallow = false) {
    const url = new URL(`${base}/nodes`);
    url.search = new URLSearchParams({ geometry: "paths", ids: id, version }).toString();
    if (shallow) url.searchParams.set("depth", "1");
    const data = await get(url);
    if (data.version !== version) throw new Error("Figma returned an unexpected version.");
    return record(data.nodes);
  }

  // Large pages can exceed the response size limit. Keep the same pin and
  // geometry on every request and never compare a partially recovered tree.
  async function nodes(
    version: string,
    id: string,
    ancestors: string[] = [],
  ): Promise<Record<string, unknown>> {
    try {
      return await fetchNodes(version, id);
    } catch (error) {
      if (!(error instanceof PayloadError)) throw error;
      const outline = await fetchNodes(version, id, true);
      const root = documentFor(outline, id);
      if (!Array.isArray(root.children) || !root.children.length) throw error;
      const path = [...ancestors, id];
      const seen = new Set(path);
      const children: Record<string, unknown>[] = [];
      if (process.stderr.isTTY) {
        process.stderr.write(
          `Reading ${root.children.length} children of ${id} one at a time (version ${version}).\n`,
        );
      }
      for (const child of root.children) {
        const { id: childId, type } = record(child);
        assertChildId(childId, seen);
        seen.add(childId);
        const full = documentFor(await nodes(version, childId, path), childId);
        if (type !== undefined && full.type !== type)
          throw new Error("Unexpected Figma child type.");
        children.push(full);
      }
      root.children = children;
      return outline;
    }
  }

  type ReadOptions = {
    version?: string;
    depth?: number;
    ids?: readonly string[];
    geometry?: boolean;
  };

  function readContent(path: string, { version, depth, ids, geometry }: ReadOptions) {
    const url = new URL(base + path);
    if (version) url.searchParams.set("version", version);
    if (depth !== undefined) url.searchParams.set("depth", String(depth));
    if (ids?.length) url.searchParams.set("ids", ids.join(","));
    if (geometry) url.searchParams.set("geometry", "paths");
    return get(url);
  }

  function readFile(options: ReadOptions = {}) {
    return readContent("", options);
  }

  function readNodes(options: ReadOptions & { ids: readonly string[]; version: string }) {
    return readContent("/nodes", options);
  }

  function readVariables() {
    return get(new URL(`${base}/variables/local`));
  }

  return { nodes, readFile, readNodes, readVariables, releases };
}
