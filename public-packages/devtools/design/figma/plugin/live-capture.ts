import {
  type Coverage,
  fileKeyPattern,
  hasDirectCoordinates,
  isComponentMaster,
  maxSnapshotNodes,
  normalizeConstraints,
  parseSnapshot,
  type SnapshotNode,
  type SnapshotV1,
  validBounds,
} from "../core/snapshot.ts";
import { hasArchiveMetadata } from "./archive-metadata.ts";
import { type EditableNode, editorBounds } from "./execute.ts";

export type EditorNode = Omit<EditableNode, "parent" | "children"> & {
  children?: readonly EditorNode[];
  parent: EditorNode | null;
  selection?: readonly EditorNode[];
  visible?: boolean;
  remote?: boolean;
  key?: string;
  isMask?: boolean;
  clipsContent?: boolean;
  layoutMode?: string;
  layoutPositioning?: string;
  sectionContentsHidden?: boolean;
  rotation?: number;
  constraints?: unknown;
  relativeTransform?: SnapshotNode["transform"];
  componentProperties?: Record<string, unknown>;
  componentPropertyDefinitions?: Record<string, unknown>;
  getPublishStatusAsync?(): Promise<string>;
  getMainComponentAsync?(): Promise<EditorNode | null>;
  loadAsync?(): Promise<void>;
  on?(type: "nodechange", listener: () => void): void;
};

export type EditorHost = {
  root: EditorNode;
  currentPage: EditorNode;
  readonly fileKey?: string;
  readonly skipInvisibleInstanceChildren?: boolean;
  getNodeByIdAsync(id: string): Promise<EditorNode | null>;
  commitUndo(): void;
  on(event: "selectionchange" | "currentpagechange", listener: () => void): void;
  ui: {
    onmessage?: (message: unknown) => void | Promise<void>;
    postMessage(message: unknown): void;
  };
};

export type KnownMappings = Record<
  string,
  readonly { kind: "catalog"; nodeId: string; symbol: string }[]
>;

export function editorFileKey(host: EditorHost): string | undefined {
  try {
    const key = host.fileKey;
    if (key && fileKeyPattern.test(key)) return key;
  } catch {
    // Public plugin hosts cannot always access the current file key.
  }
  return undefined;
}

export function editorPage(node: EditorNode): EditorNode | null {
  let parent: EditorNode | null = node;
  while (parent && parent.type !== "PAGE") parent = parent.parent;
  return parent;
}

export type LiveCaptureOptions = {
  fileKey: string;
  knownMappings?: KnownMappings;
  revision: string;
  roots: readonly EditorNode[];
  scope: SnapshotV1["scope"];
  depth?: number;
  dependencies?: boolean;
  publication?: boolean;
  cancelled(): boolean;
  progress?(message: string): void;
  watch?(page: EditorNode): void;
};

const complete = { status: "complete" } as const;
const yieldEditor = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
const unavailable = (reason: string): Coverage => ({ reason, status: "unavailable" });

function stripTextProperties(properties: Record<string, unknown> | undefined) {
  if (!properties) return;
  return Object.fromEntries(
    Object.entries(properties).filter(
      ([, property]) =>
        typeof property === "object" &&
        property !== null &&
        "type" in property &&
        property.type === "INSTANCE_SWAP",
    ),
  );
}

function liveState(node: EditorNode, childrenComplete: boolean): SnapshotNode {
  const type = node.type === "PAGE" ? "CANVAS" : node.type;
  const bounds = editorBounds(node);
  return {
    archived: hasArchiveMetadata(node) || undefined,
    bounds: validBounds(bounds) ? bounds : undefined,
    clipsContent: node.clipsContent || undefined,
    familyId:
      type === "COMPONENT" && node.parent?.type === "COMPONENT_SET" ? node.parent.id : undefined,
    id: node.id,
    key: isComponentMaster(type) ? node.key : undefined,
    layoutMode: node.layoutMode,
    locked: node.locked === true,
    mask: node.isMask === true,
    name: node.name,
    parentId: node.parent?.id ?? null,
    properties: {
      childrenComplete,
      componentProperties: stripTextProperties(node.componentProperties),
      componentPropertyDefinitions: stripTextProperties(node.componentPropertyDefinitions),
      constraints: normalizeConstraints(node.constraints),
      layoutPositioning: node.layoutPositioning,
      parentKnown: hasDirectCoordinates(node.parent?.type),
      rotation: node.rotation,
      sectionContentsHidden: node.sectionContentsHidden,
    },
    remote: isComponentMaster(type) ? node.remote : undefined,
    transform: validBounds(bounds) ? node.relativeTransform : undefined,
    type,
    visible: node.visible !== false,
  };
}

type Entry = { node: EditorNode; deep: number };

export async function captureLive(host: EditorHost, options: LiveCaptureOptions) {
  const {
    cancelled,
    dependencies,
    depth = Number.POSITIVE_INFINITY,
    fileKey,
    knownMappings,
    progress,
    publication,
    revision,
    roots,
    scope,
    watch,
  } = options;
  function check() {
    if (cancelled()) throw new Error("The preview was cancelled or the editor changed.");
  }
  check();
  const file = scope === "file";
  const errors = new Set<string>();
  const entries = new Map<string, Entry>();
  const visited = new Set<string>();
  const contextualParents = new Set<string>();
  const captured: SnapshotNode[] = [];
  const targets = new Map<string, EditorNode>();
  const remote: Record<string, { key?: string; remote: true }> = Object.create(null);
  const loaded = new Set<string>();
  let scans = 0;
  let unreadReference = false;

  async function loadPage(page: EditorNode) {
    if (loaded.has(page.id)) return true;
    try {
      await page.loadAsync?.();
      watch?.(page);
      loaded.add(page.id);
      return true;
    } catch {
      errors.add("Some editor pages could not be loaded.");
      return false;
    }
  }

  function remember(node: EditorNode, deep: number) {
    const entry = entries.get(node.id);
    if (!entry || entry.deep < deep) entries.set(node.id, { deep, node });
    if (node.parent) contextualParents.add(node.parent.id);
  }
  // Limit context to the requested roots, paths and direct neighboring layers.
  for (const root of roots) {
    if (root.removed) throw new Error("A preview root is no longer available.");
    const page = editorPage(root);
    if (page && !(await loadPage(page))) continue;
    check();
    remember(root, depth);
    const parent = root.parent;
    const outer =
      parent?.type === "SECTION" && parent.parent?.type === "PAGE" ? parent.parent : undefined;
    let ancestor = parent;
    while (ancestor) {
      // Read boundary siblings and the page neighbors of a section that can grow.
      remember(
        ancestor,
        ancestor.type !== "DOCUMENT" && (ancestor.id === parent?.id || ancestor.id === outer?.id)
          ? 1
          : 0,
      );
      ancestor = ancestor.parent;
    }
  }

  const queue: Entry[] = [];
  if (file) {
    remember(host.root, Number.POSITIVE_INFINITY);
    queue.push({ deep: Number.POSITIVE_INFINITY, node: host.root });
  } else {
    // Traverse ancestors before their children. This keeps Figma sibling order.
    queue.push(
      ...[...entries.values()]
        .filter(({ node }) => !node.parent || !entries.has(node.parent.id))
        .reverse(),
    );
  }

  while (queue.length) {
    check();
    const item = queue.pop()!;
    const entry = entries.get(item.node.id) ?? item;
    if (visited.has(entry.node.id)) continue;
    if (visited.size >= maxSnapshotNodes || queue.length > maxSnapshotNodes) {
      throw new Error("Capture limit reached. Choose a smaller scope.");
    }
    const { node, deep } = entry;
    if (node.type === "PAGE" && deep > 0 && !(await loadPage(node))) continue;
    visited.add(node.id);
    targets.set(node.id, node);

    // Keep component internals out of geometry and name scans. Dependency scans include them.
    const allChildren =
      deep > 0 && (dependencies || (!isComponentMaster(node.type) && node.type !== "INSTANCE"));
    const readsChildren = allChildren || contextualParents.has(node.id);
    const children = readsChildren ? (node.children ?? []) : [];
    const nested = deep === Number.POSITIVE_INFINITY ? Number.POSITIVE_INFINITY : deep - 1;
    const directChildren: Entry[] = [];
    for (const child of children) {
      const explicit = entries.get(child.id);
      if (allChildren || explicit) {
        const childDepth = explicit ? Math.max(explicit.deep, nested) : nested;
        remember(child, childDepth);
        directChildren.push({ deep: childDepth, node: child });
      }
    }
    const childrenComplete =
      (readsChildren && children.length === directChildren.length) || !("children" in node);
    captured.push(liveState(node, childrenComplete));
    for (let index = directChildren.length - 1; index >= 0; index--) {
      queue.push(directChildren[index]!);
    }
    scans++;
    if (scans % 128 === 0) {
      progress?.(`Read ${scans.toLocaleString()} layers`);
      await yieldEditor();
    }
  }

  // Resolve the identity of instances already in the capture even for a shallow plan.
  // Full dependency coverage still requires the separate file scan.
  const metadata = captured.filter(
    ({ type }) => type === "INSTANCE" || (publication && isComponentMaster(type)),
  );
  if (metadata.length) {
    for (let start = 0; start < metadata.length; start += 24) {
      check();
      await Promise.all(
        metadata.slice(start, start + 24).map(async (state) => {
          const node = targets.get(state.id);
          if (!node) return;
          if (state.type === "INSTANCE") {
            try {
              const master = await node.getMainComponentAsync?.();
              if (!master) unreadReference = true;
              else {
                state.componentId = master.id;
                if (master.remote) remote[master.id] = { key: master.key, remote: true };
              }
            } catch {
              unreadReference = true;
            }
          }
          if (publication && isComponentMaster(state.type)) {
            try {
              const status = await node.getPublishStatusAsync?.();
              if (status === "UNPUBLISHED") state.published = false;
              else if (status === "CURRENT" || status === "CHANGED") state.published = true;
            } catch {
              // Keep unknown status explicit so rename and archive previews fail closed.
            }
          }
        }),
      );
      if (start % 240 === 0) {
        progress?.(
          `Checked component metadata for ${Math.min(start + 24, metadata.length).toLocaleString()} layers`,
        );
        await yieldEditor();
      }
    }
  }
  check();
  const evidence = knownMappings?.[fileKey];
  const snapshot = parseSnapshot({
    coverage: {
      nodes: errors.size ? { reason: [...errors].join(" "), status: "partial" } : complete,
      styles: unavailable("This editor scan did not inventory styles."),
      text: unavailable("This editor scan omits design text."),
      usage:
        !dependencies ||
        !file ||
        errors.size ||
        unreadReference ||
        host.skipInvisibleInstanceChildren
          ? {
              reason:
                "The scan does not cover every page and resolved instance, including hidden layers.",
              status: "partial",
            }
          : complete,
      variables: unavailable("This editor scan did not inventory variables."),
    },
    fileKey,
    nodes: captured,
    resources: {
      ...(evidence
        ? { codeMappings: { complete: false, fileKey, mappings: evidence, schemaVersion: 1 } }
        : {}),
      components: remote,
    },
    revision,
    roots: roots.map(({ id }) => id),
    schemaVersion: 1,
    scope,
    source: "plugin",
  });
  return { snapshot, targets };
}
