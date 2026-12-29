import { describe, expect, it } from "vitest";

import { type CanvasLayer, type CatalogData, collect } from "./capture.ts";

const catalog: CatalogData = {
  library: {
    Badge: {
      ids: ["199:2260"],
      path: "@mystudio/ui/badge",
      props: { children: "node", variant: ["secondary", "default"] },
      required: [],
    },
  },
  tokens: { foreground: "--foreground", primary: "--primary", spacingmd: "--spacing-md" },
  version: "7",
};
function scene(type: string, settings: Partial<CanvasLayer> = {}): CanvasLayer {
  return { id: "1:2", name: type, type, visible: true, ...settings };
}
const variables = {
  async getVariableByIdAsync(id: string) {
    return {
      codeSyntax: {
        WEB:
          id === "gap"
            ? "var(--spacing-md)"
            : id === "unsafe"
              ? "var(--bad); injected"
              : "var(--foreground)",
      },
      name: id === "gap" ? "spacing/md" : "foreground",
      resolveForConsumer(layer: CanvasLayer) {
        return {
          value:
            id === "gap"
              ? 16
              : layer.resolvedVariableModes?.c === "night"
                ? { a: 1, b: 1, g: 1, r: 1 }
                : { a: 1, b: 0, g: 0, r: 0 },
        };
      },
      variableCollectionId: "c",
    };
  },
  async getVariableCollectionByIdAsync() {
    return { defaultModeId: "day", modes: [{ modeId: "night", name: "Dark" }], name: "Mode" };
  },
};
const run = (nodes: CanvasLayer[]) => collect(nodes, catalog, variables, () => {});
describe("Selection capture", () => {
  it("resolves aliases for the actual consumer and retains the CSS role, including numeric gaps", async () => {
    const result = await run([
      scene("FRAME", {
        boundVariables: { itemSpacing: { id: "gap" } },
        children: [
          scene("TEXT", {
            boundVariables: { fills: [{ id: "color" }] },
            characters: "Title",
            resolvedVariableModes: { c: "night" },
          }),
        ],
        layoutMode: "VERTICAL",
      }),
    ]);
    expect(result.tokens).toContainEqual(
      expect.objectContaining({ css: "var(--foreground)", mode: "Dark", value: "#ffffff" }),
    );
    expect(result.nodes[0]?.style?.gap).toBe("var(--spacing-md)");
    expect(result.nodes[0]?.children[0]?.style?.color).toBe("var(--foreground)");
  });
  it("reads overrides and uses only the default of a selected master set", async () => {
    const parent = scene("COMPONENT_SET", { id: "199:2260", name: "MyDevStudio / Badge" });
    const variant = scene("COMPONENT", {
      children: [scene("TEXT", { characters: "Draft", name: "Label" })],
      parent,
      variantProperties: { Type: "secondary" },
    });
    const result = await run([
      scene("INSTANCE", {
        componentProperties: { "Label#42:3": { type: "TEXT", value: "New" } },
        getMainComponentAsync: async () => variant,
        variantProperties: { Type: "secondary" },
      }),
      { ...parent, defaultVariant: variant },
    ]);
    expect(result.nodes[0]).toMatchObject({
      master: "MyDevStudio / Badge",
      props: { "Label#42:3": "New", Type: "secondary" },
    });
    expect(result.nodes[1]?.props.Label).toBe("Draft");
    expect(result.warnings.join(" ")).toMatch(/default/i);
  });
  it("skips hidden nodes, rejects unverified Web syntax and caps large selections", async () => {
    const result = await run([
      scene("TEXT", { boundVariables: { fills: [{ id: "unsafe" }] } }),
      scene("FRAME", { visible: false }),
    ]);
    expect(result.nodes).toHaveLength(1);
    expect(result.nodes[0]?.style?.color).toBeUndefined();
    expect(result.warnings.join(" ")).toMatch(/foreground/);
    await expect(
      run([scene("FRAME", { children: new Array(501).fill(scene("TEXT")) })]),
    ).rejects.toThrow("500");
  });
});
