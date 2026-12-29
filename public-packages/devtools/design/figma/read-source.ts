import { figmaClient } from "./api.ts";
import {
  type Coverage,
  indexNodes,
  object,
  parseSnapshot,
  type SnapshotV1,
} from "./core/snapshot.ts";
import { readArtifact, UsageError } from "./report.ts";
import { type CaptureControls, cancelled, captureRest } from "./rest-capture.ts";
import { type SourceOptions, sourceSelection } from "./source-options.ts";

export type ReadSourceOptions = SourceOptions & {
  requireRoots?: boolean;
  scope?: SnapshotV1["scope"];
  geometry?: boolean;
  context?: "siblings";
  maxDepth?: number;
};

type Dependencies = CaptureControls & {
  request?: typeof fetch;
  token?: string;
};

function checkScope(source: SnapshotV1, options: ReadSourceOptions) {
  if (options.scope && options.scope !== source.scope) {
    throw new UsageError(
      `The selected capture is ${source.scope} scope. Supply matching roots for ${options.scope} scope.`,
    );
  }
  if (options.requireRoots && source.scope === "file") {
    throw new UsageError("Select explicit Figma roots with --node or use a scoped snapshot.");
  }
  return source;
}

function replay(snapshot: SnapshotV1, roots: readonly string[], options: ReadSourceOptions) {
  if (!roots.length) return checkScope(snapshot, options);
  const { byId, children } = indexNodes(snapshot);
  const selected = new Set(roots);
  const keep = new Set<string>();
  const pending = roots.map((id) => {
    const node = byId.get(id);
    if (!node) throw new UsageError("One or more requested roots are absent from this snapshot.");
    let ancestor = node;
    let inScope = snapshot.roots.includes(id);
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    const includingNeighbors =
      parent?.type === "SECTION" && parent.parentId ? byId.get(parent.parentId) : undefined;
    const contextParents =
      options.context === "siblings" && parent
        ? [parent, ...(includingNeighbors?.type === "CANVAS" ? [includingNeighbors] : [])]
        : [];
    for (const parent of contextParents) {
      if (parent.type === "DOCUMENT") continue;
      for (const sibling of children.get(parent.id) ?? []) keep.add(sibling.id);
    }
    while (ancestor.parentId !== null) {
      const parent = byId.get(ancestor.parentId);
      if (!parent) break;
      if (selected.has(parent.id))
        throw new UsageError("Figma snapshot roots cannot contain one another.");
      if (snapshot.roots.includes(parent.id)) inScope = true;
      keep.add(parent.id);
      ancestor = parent;
    }
    if (!inScope) throw new UsageError("The requested root is outside the saved scope.");
    return node;
  });

  // Context-only nodes may already be in keep. Traverse the actual requested subtrees independently.
  const visited = new Set<string>();
  while (pending.length) {
    const node = pending.pop()!;
    if (visited.has(node.id)) continue;
    visited.add(node.id);
    keep.add(node.id);
    for (const child of children.get(node.id) ?? []) pending.push(child);
  }
  return checkScope(
    parseSnapshot({
      ...snapshot,
      coverage: {
        ...snapshot.coverage,
        usage: { reason: "The replay scope is narrower than the file capture.", status: "partial" },
      },
      nodes: snapshot.nodes
        .filter((node) => keep.has(node.id))
        .map((node) =>
          children.get(node.id)?.some((child) => !keep.has(child.id))
            ? { ...node, properties: { ...node.properties, childrenComplete: false } }
            : node,
        ),
      roots,
      scope: roots.every((id) => byId.get(id)?.type === "CANVAS") ? "page" : "selection",
    }),
    options,
  );
}

async function currentVariables(
  client: ReturnType<typeof figmaClient>,
  revision: string,
  signal?: AbortSignal,
): Promise<{ coverage: Coverage; resources?: SnapshotV1["resources"] }> {
  try {
    const response = await client.readVariables();
    if (
      response.error === true ||
      !object(response.meta) ||
      !object(response.meta.variables) ||
      !object(response.meta.variableCollections)
    ) {
      return {
        coverage: {
          reason: "Figma did not provide local variable and collection data.",
          status: "unavailable",
        },
      };
    }
    const current = await client.readFile({ depth: 1 });
    if (current.version !== revision) {
      return {
        coverage: {
          reason: "The file changed during the unversioned variable read. Capture it again.",
          status: "unavailable",
        },
      };
    }
    return {
      coverage: { status: "complete" },
      resources: {
        variableCollections: response.meta.variableCollections,
        variables: response.meta.variables,
      },
    };
  } catch (error) {
    cancelled(signal);
    return {
      coverage: {
        reason: `${error instanceof Error ? error.message : "Local variables are unavailable."} Use an authorized plugin capture if your Figma plan or token lacks variable access.`,
        status: "unavailable",
      },
    };
  }
}

export async function readSource(
  options: ReadSourceOptions,
  dependencies: Dependencies = {},
): Promise<SnapshotV1> {
  const source = sourceSelection(options);
  cancelled(dependencies.signal);
  if (source.kind === "snapshot") {
    return replay(parseSnapshot(await readArtifact(source.path)), source.nodes, options);
  }
  if (
    !source.nodes.length &&
    (options.requireRoots || (options.scope && options.scope !== "file"))
  ) {
    throw new UsageError("Select explicit Figma roots with --node or use a scoped snapshot.");
  }
  if (source.nodes.length && options.scope === "file") {
    throw new UsageError("A file-wide scan cannot be combined with --node.");
  }
  const token = (dependencies.token ?? process.env.FIGMA_ACCESS_TOKEN)?.trim();
  if (!token) throw new Error("Set FIGMA_ACCESS_TOKEN for a live capture or use --snapshot.");
  const client = figmaClient(source.fileKey, token, dependencies.request, {
    boundedCapture: true,
    signal: dependencies.signal,
  });

  const content = await captureRest(client, source.nodes, source.version, options, dependencies);
  const scope = !source.nodes.length
    ? "file"
    : content.roots.every((id) => content.nodes.find((node) => node.id === id)?.type === "CANVAS")
      ? "page"
      : "selection";
  const variables =
    options.includeVariables && !source.version
      ? await currentVariables(client, content.revision, dependencies.signal)
      : ({
          coverage: {
            reason: options.includeVariables
              ? "Historical file versions cannot be paired with the current-only local variables endpoint."
              : "Variable inventory was not requested.",
            status: "unavailable",
          },
        } satisfies { coverage: Coverage; resources?: SnapshotV1["resources"] });

  // Drop undefined fields so online and offline callers see the same versioned representation.
  const captured: SnapshotV1 = {
    ...content,
    coverage: { ...content.coverage, variables: variables.coverage },
    fileKey: source.fileKey,
    historical: Boolean(source.version),
    resources: { ...content.resources, ...("resources" in variables ? variables.resources : {}) },
    schemaVersion: 1,
    scope,
    source: "rest",
  };
  return checkScope(parseSnapshot(JSON.parse(JSON.stringify(captured))), options);
}
