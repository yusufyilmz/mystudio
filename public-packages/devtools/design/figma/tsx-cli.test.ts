import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { runInNewContext } from "node:vm";

import { describe, expect, it, vi } from "vitest";

import type { SnapshotV1 } from "./core/snapshot.ts";
import { readSource } from "./read-source.ts";
import { pluginSource } from "./tsx/bundle.ts";
import type { CatalogData } from "./tsx/capture.ts";
import { componentRecipes } from "./tsx/component-recipes.ts";
import { runTsx } from "./tsx-command.ts";
import { toCanvasSelection } from "./tsx-snapshot.ts";

const recipes = componentRecipes(resolve(import.meta.dirname, "../../../ui"));
const catalog: CatalogData = {
  library: {
    Card: {
      ids: ["11:1"],
      path: "@mystudio/ui/card",
      props: {
        children: "node",
        lighting: ["edge"],
        surface: ["glass"],
        title: "node",
        type: ["glass"],
      },
      recipe: recipes.Card,
      required: [],
    },
    Input: {
      ids: ["12:1"],
      path: "@mystudio/ui/input",
      props: { icon: "node", iconPosition: ["end"], placeholder: "string" },
      required: [],
    },
    SearchIcon: { ids: [], path: "@mystudio/ui/icons", props: {}, required: [] },
  },
  tokens: { spacingmd: "--spacing-md" },
  version: "7.0.0-fixture",
};
const complete = { status: "complete" } as const;
const unavailable = { reason: "Not requested", status: "unavailable" } as const;

const snapshot: SnapshotV1 = {
  coverage: {
    nodes: complete,
    styles: complete,
    text: complete,
    usage: unavailable,
    variables: complete,
  },
  fileKey: "FictionalLibrary",
  nodes: [
    {
      bindings: { itemSpacing: { id: "VariableID:1:0" } },
      id: "1:1",
      layoutMode: "VERTICAL",
      name: "Settings",
      parentId: null,
      type: "FRAME",
    },
    {
      componentId: "11:2",
      id: "1:2",
      name: "Card",
      parentId: "1:1",
      properties: {
        componentProperties: {
          "Mystery#1:0": { type: "BOOLEAN", value: true },
          Type: { type: "VARIANT", value: "glass" },
        },
      },
      type: "INSTANCE",
    },
    {
      componentId: "12:1",
      id: "1:3",
      name: "Input",
      parentId: "1:2",
      properties: {
        componentProperties: {
          "Text#1:1": { type: "TEXT", value: "Find" },
        },
      },
      type: "INSTANCE",
    },
    { componentId: "13:1", id: "1:4", name: "Trailing icon", parentId: "1:3", type: "INSTANCE" },
    {
      componentId: "14:1",
      id: "1:5",
      name: "Finish",
      parentId: "1:2",
      properties: {
        componentProperties: {
          "Material#5:6": { type: "VARIANT", value: "Glass" },
          "Other#1:0": { type: "VARIANT", value: "Frosted" },
        },
        componentPropertyReferences: { mainComponent: "Surface#5:7" },
      },
      type: "INSTANCE",
    },
    {
      componentId: "14:2",
      id: "1:6",
      name: "Lighting",
      parentId: "1:2",
      properties: {
        componentProperties: {
          "Another#1:9": { type: "VARIANT", value: "Wrong" },
          "Lighting#6:1": { type: "VARIANT", value: "Edge glow" },
        },
      },
      type: "INSTANCE",
    },
  ],
  resources: {
    componentSets: { "11:1": { name: "Card" } },
    components: {
      "11:2": { componentSetId: "11:1", name: "Type=glass" },
      "12:1": { name: "Input" },
      "13:1": { name: "Icons / Search" },
      "14:1": { name: "Surface" },
      "14:2": { name: "Lighting" },
    },
    variableCollections: {
      "1:1": { defaultModeId: "1:0", modes: [{ modeId: "1:0", name: "Default" }], name: "Spacing" },
    },
    variables: {
      "VariableID:1:0": {
        codeSyntax: { WEB: "var(--spacing-md)" },
        name: "Spacing / Md",
        valuesByMode: { "1:0": { id: "VariableID:1:1", type: "VARIABLE_ALIAS" } },
        variableCollectionId: "1:1",
      },
      "VariableID:1:1": {
        name: "Numeric base",
        valuesByMode: { "1:0": 16 },
        variableCollectionId: "1:1",
      },
    },
  },
  revision: "100",
  roots: ["1:1"],
  schemaVersion: 1,
  scope: "selection",
  source: "fixture",
};

describe("Figma TSX CLI", () => {
  it("replays an offline capture and matches the plugin sandbox on variants, icons, token roles and warnings", async () => {
    const dir = mkdtempSync(join(realpathSync(tmpdir()), "figma-tsx-"));
    const path = join(dir, "snapshot.json");
    const output = join(dir, "SettingsView.tsx");
    try {
      writeFileSync(path, JSON.stringify(snapshot));
      const { selection, variables } = toCanvasSelection(snapshot);
      const messages: unknown[] = [];
      const ui = {
        onmessage: async (_message: unknown) => {},
        postMessage: (message: unknown) => messages.push(message),
      };
      runInNewContext(pluginSource(catalog).js, {
        __html__: "",
        figma: {
          currentPage: { selection },
          fileKey: snapshot.fileKey,
          on() {},
          root: { setRelaunchData() {} },
          showUI() {},
          ui,
          variables,
        },
        setTimeout,
      });
      await ui.onmessage({ channel: "panel", type: "ready" });
      await ui.onmessage({ channel: "panel", name: "SettingsView", type: "generate" });
      const caller = { catalog, uiVersion: catalog.version };
      const result = await runTsx(
        { explain: true, name: "SettingsView", output, snapshot: path },
        caller,
      );
      const code = readFileSync(output, "utf8");
      expect(code).toContain("<Card");
      expect(code).toContain('lighting="edge"');
      expect(code).not.toContain('surface="glass"');
      expect(code).toContain('iconPosition="end"');
      expect(code).toContain("SearchIcon");
      expect(code).toContain("var(--spacing-md)");
      expect(messages.at(-1)).toMatchObject({
        code: `${code.trimEnd()}\n`,
        type: "result",
        warnings: result.warnings,
      });
      expect(result.items).toContainEqual(
        expect.objectContaining({
          acceptedProps: expect.arrayContaining(["type"]),
          component: "Card",
          id: "1:2",
        }),
      );
      expect(result.warnings?.join(" ")).toContain("mystery");
      const liveOutput = join(dir, "LiveSettingsView.tsx");
      const apiTree = (id: string): Record<string, unknown> => {
        const node = snapshot.nodes.find((entry) => entry.id === id);
        return node
          ? {
              boundVariables: node.bindings,
              componentId: node.componentId,
              id,
              layoutMode: node.layoutMode,
              name: node.name,
              type: node.type,
              ...node.properties,
              children: snapshot.nodes
                .filter((entry) => entry.parentId === id)
                .map((child) => apiTree(child.id)),
            }
          : {};
      };
      const request = vi.fn<typeof fetch>(async (url) =>
        String(url).endsWith("/variables/local")
          ? Response.json({
              meta: {
                variableCollections: snapshot.resources?.variableCollections,
                variables: snapshot.resources?.variables,
              },
            })
          : Response.json({
              componentSets: snapshot.resources?.componentSets,
              components: snapshot.resources?.components,
              document: {
                children: [
                  { children: [apiTree("1:1")], id: "0:1", name: "Example", type: "CANVAS" },
                ],
                id: "0:0",
                name: "Document",
                type: "DOCUMENT",
              },
              styles: {},
              version: snapshot.revision,
            }),
      );
      const live = await runTsx(
        {
          explain: true,
          includeText: true,
          name: "SettingsView",
          output: liveOutput,
          url: "https://www.figma.com/design/FictionalLibrary/Sample?node-id=1-1",
        },
        {
          ...caller,
          read: (options) => readSource(options, { request, token: "fictional-token" }),
        },
      );
      expect(readFileSync(liveOutput, "utf8")).toBe(code);
      expect(live.summary?.imports).toEqual(result.summary?.imports);
      expect(live.summary?.tokens).toEqual(result.summary?.tokens);
      expect(live.warnings).toEqual(result.warnings);
      expect(request).toHaveBeenCalledTimes(3);
    } finally {
      rmSync(dir, { force: true, recursive: true });
    }
  });

  it("reports caller UI version drift and withheld text as review items", async () => {
    const result = await runTsx(
      { name: "SettingsView" },
      {
        catalog,
        read: async () => ({ ...snapshot, coverage: { ...snapshot.coverage, text: unavailable } }),
        uiVersion: "1.0.0",
      },
    );
    expect(result.summary).toMatchObject({
      callerUiVersion: "1.0.0",
      catalogVersion: catalog.version,
    });
    expect(result.warnings?.join(" ")).toMatch(/caller has 1.0.0.*text:/s);
    expect(result.artifacts).toEqual([]);
  });

  it("stops a partial capture before generating or opening an output file", async () => {
    await expect(
      runTsx(
        { name: "SettingsView" },
        {
          catalog,
          read: async () => ({
            ...snapshot,
            coverage: { ...snapshot.coverage, nodes: { ...unavailable, status: "partial" } },
          }),
        },
      ),
    ).rejects.toThrow(/incomplete|partial/i);
  });
});
