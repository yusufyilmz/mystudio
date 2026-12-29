import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { readSource } from "./read-source.ts";

const version = "501";
const regular = { height: 36, width: 120, x: 102, y: 409 };
const instance = {
  absoluteBoundingBox: regular,
  componentId: "2:4",
  componentProperties: { Caption: { type: "TEXT", value: "private override" } },
  id: "2:3",
  name: "Example instance",
  relativeTransform: [
    [1, 0, 10],
    [0, 1, 20],
  ],
  size: { x: 120, y: 36 },
  type: "INSTANCE",
  visible: false,
};
const title = { characters: "Private words", id: "2:5", name: "Title", type: "TEXT" };
const master = { id: "2:4", name: "Example", type: "COMPONENT" };
const category = { children: [instance, title], id: "2:2", name: "Examples", type: "FRAME" };
const page = { children: [category, master], id: "1:1", name: "Library", type: "CANVAS" };
const root = (children: unknown[]) => ({ children, id: "0:0", name: "Document", type: "DOCUMENT" });
const metadata = {
  componentSets: {},
  components: { "2:4": { key: "fictionalMaster", name: "Example", remote: false } },
  styles: {},
};
const file = (children: unknown[]) =>
  Response.json({ ...metadata, document: root(children), version });
const batch = (id: string, document: unknown) =>
  Response.json({ nodes: { [id]: { ...metadata, document } }, version });
const childrenBatch = (available: boolean) =>
  Response.json({
    nodes: {
      [category.id]: { ...metadata, document: category },
      [master.id]: available ? { ...metadata, document: master } : null,
    },
    version,
  });

describe("readSource", () => {
  it("pins each split chunk and retains local transforms, hidden instances and their direct master IDs", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(file([{ ...page, children: [] }]))
      .mockResolvedValueOnce(new Response(null, { status: 413 }))
      .mockResolvedValueOnce(batch(page.id, { ...page, children: [category, master] }))
      .mockResolvedValueOnce(childrenBatch(true));
    const progress = vi.fn();
    const snapshot = await readSource(
      { file: "Fictional" },
      { progress, request, token: "sample" },
    );
    expect(snapshot.revision).toBe(version);
    expect(snapshot.coverage.usage.status).toBe("complete");
    expect(snapshot.nodes.map((node) => node.id)).toEqual([
      "0:0",
      "1:1",
      "2:2",
      "2:3",
      "2:5",
      "2:4",
    ]);
    expect(snapshot.nodes.find((node) => node.id === instance.id)).toMatchObject({
      bounds: { height: 36, width: 120, x: 10, y: 20 },
      componentId: master.id,
      parentId: category.id,
      visible: false,
    });
    expect(snapshot.resources?.components).toMatchObject({
      [master.id]: { key: "fictionalMaster" },
    });
    expect(JSON.stringify(snapshot)).not.toMatch(/Private words|private override/);
    const urls = request.mock.calls.map(([url]) => new URL(String(url)));
    expect(
      urls.every((url) => url.hostname === "api.figma.com" && !url.searchParams.has("geometry")),
    ).toBe(true);
    expect(urls.slice(1).every((url) => url.searchParams.get("version") === version)).toBe(true);
    expect(progress).toHaveBeenCalled();
  });

  it("keeps historical scoped links pinned and replays snapshots with transport disabled", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValueOnce(file([page]));
    const historic = await readSource(
      {
        includeText: true,
        includeVariables: true,
        url: "https://www.figma.com/design/Fictional/Sample?node-id=2-2&version-id=501",
      },
      { request, token: "sample" },
    );
    expect(request).toHaveBeenCalledTimes(1);
    expect(new URL(String(request.mock.calls[0]?.[0])).searchParams.get("version")).toBe(version);
    expect(historic).toMatchObject({ historical: true, roots: ["2:2"], scope: "selection" });
    expect(historic.nodes.find((node) => node.id === title.id)?.text).toBe("Private words");
    expect(historic.coverage.variables).toMatchObject({
      reason: expect.stringMatching(/historical/i),
      status: "unavailable",
    });
    const temp = await mkdtemp(join(await realpath(tmpdir()), "figma-replay-"));
    try {
      const path = join(temp, "snapshot.json");
      await writeFile(path, JSON.stringify(historic));
      const network = vi.fn<typeof fetch>().mockRejectedValue(new Error("network disabled"));
      expect(await readSource({ snapshot: path }, { request: network, token: "" })).toEqual(
        historic,
      );
      expect(network).not.toHaveBeenCalled();
    } finally {
      await rm(temp, { force: true, recursive: true });
    }
  });

  it("reports missing child coverage rather than certifying absent instance references", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(file([{ ...page, children: [] }]))
      .mockResolvedValueOnce(new Response(null, { status: 413 }))
      .mockResolvedValueOnce(batch(page.id, { ...page, children: [category, master] }))
      .mockResolvedValueOnce(childrenBatch(false));
    const snapshot = await readSource({ file: "Fictional" }, { request, token: "sample" });
    expect(snapshot.coverage.nodes).toMatchObject({
      reason: expect.stringMatching(/missing/i),
      status: "partial",
    });
    expect(snapshot.coverage.usage.status).toBe("partial");
    expect(snapshot.nodes.find((node) => node.id === instance.id)?.componentId).toBe(master.id);
  });

  it("keeps denied variable access distinct from content and style coverage", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(file([page]))
      .mockResolvedValueOnce(new Response("private response", { status: 403 }));
    const snapshot = await readSource(
      { file: "Fictional", includeVariables: true, node: category.id },
      { request, token: "sample" },
    );
    expect(snapshot.coverage.nodes.status).toBe("complete");
    expect(snapshot.coverage.styles.status).toBe("complete");
    expect(snapshot.coverage.variables).toMatchObject({
      reason: expect.stringMatching(/403/),
      status: "unavailable",
    });
    expect(JSON.stringify(snapshot)).not.toContain("private response");
  });

  it("rejects ambiguous targets and cancels before additional calls", async () => {
    const request = vi.fn<typeof fetch>();
    await expect(
      readSource({ file: "Fictional", requireRoots: true }, { request }),
    ).rejects.toThrow(/--node/);
    const controller = new AbortController();
    controller.abort();
    await expect(
      readSource({ file: "Fictional" }, { request, signal: controller.signal, token: "sample" }),
    ).rejects.toThrow(/cancel/i);
    expect(request).not.toHaveBeenCalled();
  });

  it("uses a shallow pinned geometry read and retains complete direct sibling order", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(file([{ ...page, children: [{ ...category, children: [] }] }]))
      .mockResolvedValueOnce(batch(category.id, category))
      .mockResolvedValueOnce(
        batch(page.id, { ...page, children: [master, { ...category, children: [] }] }),
      );
    const snapshot = await readSource(
      { context: "siblings", file: "Fictional", geometry: true, maxDepth: 1, node: category.id },
      { request, token: "sample" },
    );
    expect(snapshot.nodes.map((node) => node.id)).toEqual([
      "0:0",
      "1:1",
      "2:4",
      "2:2",
      "2:3",
      "2:5",
    ]);
    expect(snapshot.nodes.find((node) => node.id === page.id)?.properties?.childrenComplete).toBe(
      true,
    );
    expect(
      snapshot.nodes.find((node) => node.id === category.id)?.properties?.childrenComplete,
    ).toBe(true);
    expect(snapshot.nodes.find((node) => node.id === master.id)?.properties?.childrenComplete).toBe(
      false,
    );
    const query = request.mock.calls.map(([url]) => new URL(String(url)).searchParams);
    expect(
      query.map((params) => [params.get("depth"), params.get("version"), params.get("geometry")]),
    ).toEqual([
      ["2", null, null],
      ["1", version, "paths"],
      ["1", version, "paths"],
    ]);
  });

  it("honors bounded retries and cancels an active split without accepting partial usage", async () => {
    const retry = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { headers: { "Retry-After": "0" }, status: 429 }))
      .mockResolvedValueOnce(file([page]));
    expect(
      (
        await readSource(
          { file: "Fictional", node: category.id },
          { request: retry, token: "sample" },
        )
      ).revision,
    ).toBe(version);
    expect(retry).toHaveBeenCalledTimes(2);
    const controller = new AbortController();
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(file([{ ...page, children: [] }]))
      .mockResolvedValueOnce(new Response(null, { status: 413 }))
      .mockResolvedValueOnce(batch(page.id, page));
    const progress = () => controller.abort();
    await expect(
      readSource(
        { file: "Fictional" },
        { progress, request, signal: controller.signal, token: "sample" },
      ),
    ).rejects.toThrow(/cancel/i);
    expect(request).toHaveBeenCalledTimes(3);
  });
});
