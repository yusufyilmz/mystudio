import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { API } from "typescript/sync";

import { catalogMappings } from "../core/catalog-mappings.ts";
import { pluginSource } from "./bundle.ts";
import { buildComponents } from "./components.ts";
import { type DesignLayer, generate } from "./generate.ts";
import { buildTokens } from "./tokens.ts";

const root = resolve(import.meta.dirname, "../../../../..");
const ui = resolve(root, "public-packages/ui");

function connectedInstance(file: string, master: string): DesignLayer {
  const source = readFileSync(resolve(ui, "src", file), "utf8");
  const link = new URL(/^\/\/ url=(\S+)/m.exec(source)?.[1] ?? "");
  const masterId = link.searchParams.get("node-id")?.replace("-", ":");
  return {
    children: [],
    id: "1:1",
    master,
    masterFileKey: link.pathname.split("/")[2],
    masterId,
    name: master,
    props: {},
    type: "INSTANCE",
  };
}

describe("Figma TSX component catalog", () => {
  it("uses the package API, including re-exports, CVA variants, union props and Code Connect masters", () => {
    const components = buildComponents(root);
    const { ts } = pluginSource({ library: components, tokens: buildTokens(root), version: "7" });
    // Leave room for ui.html and transport encoding in the team plugin request.
    expect(Buffer.byteLength(JSON.stringify(ts))).toBeLessThan(84000);
    expect(components.Button).toMatchObject({
      ids: expect.arrayContaining(["118:1103", "118:856", "2620:3726"]),
      path: "@mystudio/ui/button",
      props: {
        "aria-label": "string",
        children: "node",
        disabled: "boolean",
        loading: "boolean",
        size: expect.arrayContaining(["icon-sm", "md"]),
        startIcon: "node",
        variant: expect.arrayContaining(["glass", "outline", "primary"]),
      },
      required: [],
    });
    expect(components.Badge?.props.variant).toContain("default");
    expect(components.Card?.props).toMatchObject({
      borderAccent: expect.arrayContaining(["top", "bottom"]),
      gradient: expect.arrayContaining(["accent-glow"]),
      type: expect.arrayContaining(["glass", "elevated"]),
    });
    expect(components.Button?.props.type).toBeUndefined();
    expect(components.Badge?.props.title).toBeUndefined();
    expect(components.Input?.props.children).toBeUndefined();
    expect(components.GitHubIcon?.path).toBe("@mystudio/ui/icons");
    expect(components.LucideStar).toBeUndefined();
    const { code } = generate(
      [
        {
          children: [],
          id: "4:5460",
          master: "icon/plus",
          name: "Button icon",
          props: {},
          slot: "Start icon",
          type: "INSTANCE",
        },
      ],
      components,
      "ActionIcon",
    );
    expect(code).toContain('import { PlusIcon } from "@mystudio/ui/icons"');
    expect(code).toContain('<PlusIcon aria-hidden="true" />');
    expect(components.Input?.props).toMatchObject({ placeholder: "string", textarea: "boolean" });
    expect(components.Typography?.props.variant).toContain("body1");
    expect(components.CommentComposer?.ids).toContain("709:5456");
    expect(components.AccordionCollection?.required).toEqual(
      expect.arrayContaining(["label", "items"]),
    );
    expect(components.AccordionCollection?.props.items).toBeUndefined();
    expect(components.ButtonProps).toBeUndefined();
    expect(components.Button?.props.onClick).toBeUndefined();
    expect(components.CommentComposer?.props.onSubmit).toBeUndefined();
    expect(components.Button?.props.dangerouslySetInnerHTML).toBeUndefined();
  });
  it("uses the same Code Connect identities for organizer evidence and TSX generation", () => {
    const components = buildComponents(root);
    const evidence = catalogMappings(components);
    for (const [file, component] of [
      ["cards/card/Card.figma.ts", "Card"],
      ["actions/button/Button.figma.ts", "Button"],
      ["forms/input/Input.figma.ts", "Input"],
      ["forms/input/MultilineInput.figma.ts", "Input"],
    ]) {
      const source = connectedInstance(file!, "Renamed fixture");
      const knownFile = source.masterFileKey!;
      expect(evidence[knownFile]).toContainEqual({
        kind: "catalog",
        nodeId: source.masterId,
        symbol: component,
      });
      expect(generate([source], components, "Fixture").components).toEqual([component]);
      expect(
        generate([{ ...source, masterFileKey: "ForeignLibrary" }], components, "Fixture")
          .components,
      ).toEqual([]);
    }

    const multiline = connectedInstance("forms/input/MultilineInput.figma.ts", "Input");
    const ordinary = connectedInstance("forms/input/Input.figma.ts", "Input");
    expect(generate([multiline], components, "Fixture").code).toContain("<Input textarea />");
    for (const source of [ordinary, { ...multiline, masterFileKey: "ForeignLibrary" }]) {
      expect(generate([source], components, "Fixture").code).toContain("<Input />");
    }
  });
  it("typechecks generated variants, nested JSX, icons and required props against the public package", () => {
    const file = resolve(ui, "src/figma-synthetic.tsx");
    const glassCards: DesignLayer[] = ["glass", "liquid-glass"].flatMap((materialType) =>
      ["custom", "plain", "stack"].map((layout, index) => {
        const id = `${materialType}:${index}`;
        return {
          children: [
            {
              children: [],
              id: `${id}:1`,
              master: "Surface",
              name: "Surface",
              props: { "Material#50:3": layout === "plain" ? "Frosted" : "Glass" },
              type: "INSTANCE",
            },
          ],
          id,
          master: "Card",
          name: "Card",
          props: { Layout: layout, Type: materialType },
          type: "INSTANCE",
        };
      }),
    );
    const { code } = generate(
      [
        {
          children: [
            {
              children: [
                {
                  children: [],
                  id: "1:3",
                  master: "Icons / Search",
                  name: "Search",
                  props: {},
                  slot: "Trailing icon",
                  type: "INSTANCE",
                },
              ],
              id: "1:2",
              master: "Input",
              name: "Input",
              props: { Text: "Find" },
              type: "INSTANCE",
            },
          ],
          id: "1:1",
          master: "Card",
          name: "Card",
          props: { Title: "Settings", Type: "glass" },
          type: "INSTANCE",
        },
        {
          children: [],
          id: "1:4",
          master: "AccordionCollection",
          name: "Items",
          props: {},
          type: "INSTANCE",
        },
        ...glassCards,
      ],
      buildComponents(root),
      "SettingsView",
    );
    expect(code).toContain('type="glass"');
    expect(code).toContain('type="liquid-glass"');
    expect(code).toContain('surface="frosted"');
    expect(code).not.toContain('surface="glass"');
    expect(code).toContain('iconPosition="end"');
    expect(code).toContain('ComponentProps<typeof AccordionCollection>["items"]');
    const api = new API({ cwd: ui });
    try {
      const { options } = api.parseConfigFile(resolve(ui, "tsconfig.json"));
      const snapshot = api.createSnapshot({
        createPrograms: [{ compilerOptions: options, rootFiles: [file] }],
        fileSystem: { files: { [file]: code }, kind: "layer" },
      });
      const [program] = snapshot.operation.createdPrograms;
      expect(program.getSourceFile(file)).toBeDefined();
      expect(program.getSyntacticDiagnostics(file)).toEqual([]);
      expect(program.getSemanticDiagnostics(file)).toEqual([]);
    } finally {
      api.close();
    }
  });
});
