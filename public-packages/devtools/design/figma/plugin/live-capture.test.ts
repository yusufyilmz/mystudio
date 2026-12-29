import { describe, expect, it, vi } from "vitest";

import { planCompact } from "../core/compact.ts";
import { planLayout } from "../core/layout.ts";
import { planNames } from "../core/organize.ts";
import type { SnapshotNode, SnapshotV1 } from "../core/snapshot.ts";
import { readSource } from "../read-source.ts";
import type { EditorHost, EditorNode } from "./live-capture.ts";
import { installReviews } from "./review-controller.ts";

const fileKey = "FictionalGardenFile";
const revision = "701";
type FixtureNode = Omit<EditorNode, "children"> & {
  children?: FixtureNode[];
  publication?: string;
};

function layer(
  id: string,
  type: string,
  name: string,
  bounds?: [number, number, number, number],
): FixtureNode {
  const [x, y, width, height] = bounds ?? [];
  return {
    ...(["DOCUMENT", "PAGE", "SECTION", "FRAME", "INSTANCE", "COMPONENT", "COMPONENT_SET"].includes(
      type,
    )
      ? { children: [] }
      : {}),
    height,
    id,
    name,
    parent: null,
    get relativeTransform(): SnapshotNode["transform"] {
      return this.x === undefined || this.y === undefined
        ? undefined
        : [
            [1, 0, this.x],
            [0, 1, this.y],
          ];
    },
    resizeWithoutConstraints(w, h) {
      this.width = w;
      this.height = h;
    },
    type,
    visible: true,
    width,
    x,
    y,
  };
}

function append(parent: FixtureNode, ...children: FixtureNode[]) {
  for (const child of children) {
    child.parent = parent;
    parent.children?.push(child);
  }
}

function component(id: string, type: string, name: string, publication?: string) {
  const node = layer(id, type, name, [0, 0, 160, 80]);
  node.publication = publication;
  node.getPublishStatusAsync = async () => {
    if (!node.publication) throw new Error("Status is unavailable");
    return node.publication;
  };
  return node;
}

function fixture(nested = false) {
  const root = layer("0:0", "DOCUMENT", "Garden plans");
  const page = layer("0:1", "PAGE", "Samples");
  const unusedPage = layer("0:2", "PAGE", "Other page");
  unusedPage.loadAsync = vi.fn(async () => {});
  const category = layer("1:1", "SECTION", "Garden previews", [32, 90, 900, 900]);
  const outer = layer("1:5", "SECTION", "Garden library", [80, 60, 230, 220]);
  const remoteMaster = component("70:1", "COMPONENT", "Remote garden card", "CURRENT");
  remoteMaster.remote = true;
  remoteMaster.key = "gardenCardMasterKey";
  const replacement = component("70:2", "COMPONENT", "Remote park card", "CURRENT");
  const instance = layer("1:2", "INSTANCE", "Draft rose card", [280.5, 340.125, 160, 80]);
  const neighbor = layer("1:3", "FRAME", "Draft tulip card", [620, 480, 120, 60]);
  const distant = layer("1:4", "SECTION", "Adjacent examples", [1100, 90, 250, 300]);
  instance.constraints = { horizontal: "STRETCH", vertical: "MAX" };
  instance.layoutMode = "NONE";
  instance.layoutPositioning = "AUTO";
  let main = remoteMaster;
  instance.getMainComponentAsync = vi.fn(async () => main);
  append(root, page, unusedPage);
  if (nested) {
    append(page, outer, distant);
    append(outer, category);
  } else append(page, category, distant);
  append(category, instance, neighbor);
  page.selection = [category];

  function find(id: string, owner = root): FixtureNode | undefined {
    if (owner.id === id) return owner;
    for (const child of owner.children ?? []) {
      const found = find(id, child);
      if (found) return found;
    }
    return undefined;
  }
  const resources = {
    componentSets: {},
    components: { [remoteMaster.id]: { key: remoteMaster.key, remote: true } },
    styles: {},
  };
  function raw(node: FixtureNode, depth: number, geometry: boolean): Record<string, unknown> {
    const type = node.type === "PAGE" ? "CANVAS" : node.type;
    let absX = 0;
    let absY = 0;
    for (let cursor: EditorNode | null = node; cursor; cursor = cursor.parent) {
      absX += cursor.x ?? 0;
      absY += cursor.y ?? 0;
    }
    return {
      id: node.id,
      name: node.name,
      type,
      ...(node.children && depth > 0
        ? { children: node.children.map((child) => raw(child, depth - 1, geometry)) }
        : {}),
      ...(geometry && type === "SECTION"
        ? { absoluteBoundingBox: { height: node.height, width: node.width, x: absX, y: absY } }
        : geometry && node.relativeTransform
          ? {
              relativeTransform: node.relativeTransform,
              size: { x: node.width, y: node.height },
            }
          : {}),
      ...(node === instance
        ? {
            componentId: remoteMaster.id,
            constraints: { horizontal: "LEFT_RIGHT", vertical: "BOTTOM" },
          }
        : {}),
    };
  }
  const request = vi.fn<typeof fetch>(async (input) => {
    const url = new URL(String(input));
    const depth = Number(url.searchParams.get("depth") ?? Number.POSITIVE_INFINITY);
    const geometry = url.searchParams.get("geometry") === "paths";
    if (url.pathname.endsWith("/nodes")) {
      const ids = (url.searchParams.get("ids") ?? "").split(",");
      const nodes = ids.map((id) => {
        const node = find(id);
        return [id, node ? { ...resources, document: raw(node, depth, geometry) } : null];
      });
      return Response.json({ nodes: Object.fromEntries(nodes), version: revision });
    }
    return Response.json({ ...resources, document: raw(root, depth, geometry), version: revision });
  });
  const commits = vi.fn();
  const messages: unknown[] = [];
  const host: EditorHost = {
    commitUndo: commits,
    currentPage: page,
    fileKey,
    getNodeByIdAsync: async (id) => find(id) ?? null,
    on() {},
    root,
    ui: { postMessage: (message) => messages.push(message) },
  };
  installReviews(host);
  return {
    category,
    changeMaster: () => {
      main = replacement;
    },
    commits,
    instance,
    page,
    request,
    rest: (maxDepth?: number) =>
      readSource(
        { context: "siblings", file: fileKey, geometry: true, maxDepth, node: category.id },
        { request, token: "fictional-token" },
      ),
    send: async (message: unknown) => {
      await host.ui.onmessage?.(message);
      return messages.at(-1) as {
        reviewApplied?: number;
        reviewDraft?: { count: number; skipped: { id: string; reason: string }[]; token: string };
        reviewError?: string;
      };
    },
    unusedPage,
  };
}

const planners = {
  compact: (snapshot: SnapshotV1) => planCompact(snapshot, {}),
  layout: (snapshot: SnapshotV1) => planLayout(snapshot, {}),
  organize: (snapshot: SnapshotV1) => planNames(snapshot, { find: "Draft", replace: "Example" }),
};

describe("REST plan import into the Figma organizer", () => {
  it.each(["layout", "organize", "compact"] as const)(
    "imports and applies an unchanged %s plan with an instance in scope",
    async (kind) => {
      const sandbox = fixture();
      const snapshot = await sandbox.rest(kind === "organize" ? undefined : 1);
      const plan = planners[kind](snapshot);
      expect(plan.conflicts).toEqual([]);
      expect(plan.operations.length).toBeGreaterThan(0);
      const preview = await sandbox.send({ json: JSON.stringify(plan), type: "reviewImport" });
      expect(preview.reviewError).toBeUndefined();
      expect(preview.reviewDraft?.count).toBe(plan.operations.length);
      const applied = await sandbox.send({
        confirm: "apply",
        token: preview.reviewDraft?.token,
        type: "reviewConfirm",
      });
      expect(applied.reviewError).toBeUndefined();
      expect(sandbox.commits).toHaveBeenCalledOnce();
      expect(sandbox.unusedPage.loadAsync).not.toHaveBeenCalled();
    },
  );

  it.each(["import", "confirmation"])("rejects an instance swap before %s", async (phase) => {
    const sandbox = fixture();
    const plan = planLayout(await sandbox.rest(1), {});
    if (phase === "import") sandbox.changeMaster();
    const preview = await sandbox.send({ json: JSON.stringify(plan), type: "reviewImport" });
    if (phase === "import") {
      expect(preview.reviewError).toMatch(/changed/);
    } else {
      expect(preview.reviewDraft?.token).toBeTruthy();
      sandbox.changeMaster();
      const result = await sandbox.send({
        confirm: "apply",
        token: preview.reviewDraft?.token,
        type: "reviewConfirm",
      });
      expect(result.reviewError).toMatch(/changed/);
    }
    expect(sandbox.commits).not.toHaveBeenCalled();
  });
  it("verifies page neighbors when a nested layout expands its parent section", async () => {
    const sandbox = fixture(true);
    const plan = planLayout(await sandbox.rest(1), { relocate: true });
    expect(plan.conflicts).toEqual([]);
    expect(plan.operations).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: "1:5", kind: "resize" })]),
    );
    const preview = await sandbox.send({ json: JSON.stringify(plan), type: "reviewImport" });
    expect(preview.reviewError).toBeUndefined();
    expect(preview.reviewDraft?.count).toBe(plan.operations.length);
    expect(sandbox.unusedPage.loadAsync).not.toHaveBeenCalled();
  });
});

describe("organizer publication protection", () => {
  it("only previews unpublished local masters and reports blocked descendants", async () => {
    const sandbox = fixture();
    const published = component("3:1", "COMPONENT", "Draft published", "CHANGED");
    const unknown = component("3:2", "COMPONENT", "Draft unknown");
    const local = component("3:3", "COMPONENT", "Draft local", "UNPUBLISHED");
    const set = component("3:4", "COMPONENT_SET", "Draft set", "CURRENT");
    const variant = component("3:5", "COMPONENT", "Color=Rose", "UNPUBLISHED");
    const detail = layer("3:6", "TEXT", "Draft label");
    append(sandbox.category, published, unknown, local, set);
    append(set, variant);
    append(variant, detail);

    const result = await sandbox.send({
      find: "Draft",
      ids: [published.id, unknown.id, local.id, set.id, detail.id],
      to: "Reviewed",
      type: "reviewNames",
    });
    expect(result.reviewError).toBeUndefined();
    expect(result.reviewDraft?.count).toBe(1);
    expect(result.reviewDraft?.skipped).toMatchObject([
      { id: published.id, reason: expect.stringMatching(/is published/) },
      { id: unknown.id, reason: expect.stringMatching(/could not be verified/) },
      { id: set.id, reason: expect.stringMatching(/is published/) },
      { id: detail.id, reason: expect.stringContaining(set.name) },
    ]);

    local.publication = "CURRENT";
    const confirm = await sandbox.send({
      confirm: "apply",
      token: result.reviewDraft?.token,
      type: "reviewConfirm",
    });
    expect(confirm.reviewError).toMatch(/is published/);
    expect(local.name).toBe("Draft local");
    expect(sandbox.commits).not.toHaveBeenCalled();
  });

  it("rechecks live publication even for an imported plan with unpublished evidence", async () => {
    const sandbox = fixture();
    const master = component("3:1", "COMPONENT", "Draft garden master", "CURRENT");
    append(sandbox.category, master);
    const snapshot = await sandbox.rest();
    const plan = planNames(
      {
        ...snapshot,
        nodes: snapshot.nodes.map((node) =>
          node.id === master.id ? { ...node, published: false } : node,
        ),
      },
      { find: "Draft garden", replace: "Approved" },
    );
    expect(plan.operations).toHaveLength(1);
    const preview = await sandbox.send({ json: JSON.stringify(plan), type: "reviewImport" });
    expect(preview.reviewError).toMatch(/is published/);
    expect(sandbox.commits).not.toHaveBeenCalled();
  });
});
