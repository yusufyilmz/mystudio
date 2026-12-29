import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { after, before, describe, it } from "node:test";

// Inspect the React props passed to Code Connect, including nested import sections.
const runtime = `data:text/javascript,${encodeURIComponent(`
  export default {
    code: (_, ...props) => Object.fromEntries(props.flatMap((prop) =>
      Array.isArray(prop) ? (typeof prop[0] === "string" ? [prop] : []) : Object.entries(prop ?? {})
    )),
    helpers: { react: { renderProp: (name, value) => [name, value] } },
  };
`)}`;
const { default: figma } = await import(runtime);
const preview = [
  { code: "<Preview />", nestedImports: ['import { Preview } from "./preview";'], type: "CODE" },
];
function swap(example = preview, nestable = true) {
  return {
    executeTemplate: () => ({ example, metadata: { nestable } }),
    hasCodeConnect: () => true,
    type: "INSTANCE",
  };
}

let exampleId = 0;
async function example(card, properties, media) {
  const reveal = card === "reveal";
  figma.selectedInstance = {
    getBoolean: (key) => properties[key] === true,
    getEnum: (key, options) => options[properties[key]],
    getInstanceSwap: (name) => (name === (reveal ? "Preview media" : "media") ? media : undefined),
    getString: (name) => name,
  };
  // The selected instance is read when each template module loads.
  const file = reveal ? "reveal-card/RevealCard" : "catalog-card/CatalogCard";
  const { default: template } = await import(
    `../src/cards/${file}.figma.ts?example=${++exampleId}`
  );
  return template.example;
}

describe("Card Code Connect", () => {
  let hooks;
  before(() => {
    hooks = registerHooks({
      resolve(name, context, next) {
        if (name === "figma") return { shortCircuit: true, url: runtime };
        return next(name.endsWith(".figma.helpers") ? `${name}.ts` : name, context);
      },
    });
  });
  after(() => hooks.deregister());

  it("renders each secondary Card and CardContent node with its own props and public import", async () => {
    const manifest = new URL("../src/cards/card/Card.figma.batch.json", import.meta.url);
    const { components, templateFile } = JSON.parse(readFileSync(manifest, "utf8"));
    const cases = new Map([
      ["135-597", ["borderAccent", "bottom"]],
      ["135-587", ["appearance", "muted"]],
      ["2651-2271", ["gradient", "accent-glow"]],
      ["3936-99778", ["composition", "studio-glass"]],
      ["2662-2931", ["hoverEffect", "tilt"]],
      ["2662-3018", ["motion", "float"]],
      ["135-605", ["pattern", "dots"]],
      ["2651-2277", ["hoverEffect", "spotlight"]],
      ["2655-2497", ["layout", "split"]],
      ["2655-2812", ["overlay", "heavy"]],
      ["136-732", ["title", "Example"]],
    ]);
    const ids = new Set();
    for (const entry of components) {
      const node = new URL(entry.url).searchParams.get("node-id");
      assert.ok(cases.has(node), `Unexpected or repeated node ${node}`);
      const [prop, value] = cases.get(node);
      cases.delete(node);
      figma.batch = entry;
      figma.selectedInstance = {
        findInstance: () => ({ getString: () => "Nested", type: "INSTANCE" }),
        getBoolean: () => true,
        getEnum: (key, values) => values[key === prop ? value : "false"],
        getString: () => "Example",
      };
      const { default: template } = await import(new URL(`${templateFile}?node=${node}`, manifest));
      const content = prop === "layout" || prop === "overlay" || prop === "title";
      const component = content ? "CardContent" : "Card";
      const path = content ? "card-content" : "card";
      assert.equal(entry.component, component);
      assert.equal(entry.source, `public-packages/ui/src/cards/card/${component}.tsx`);
      assert.deepEqual(template.imports, [`import { ${component} } from "@mystudio/ui/${path}";`]);
      assert.equal(template.example[prop], value, node);
      if (prop === "composition") assert.equal(template.example.title, "Nested");
      assert.ok(template.metadata.nestable);
      assert.ok(template.id && !ids.has(template.id));
      ids.add(template.id);
    }
    assert.equal(cases.size, 0);
  });

  it("matches the built-in glass surface across Card layouts and preserves an explicit override", async () => {
    const { cardTemplate } = await import("../src/cards/card/Card.figma.helpers.ts");
    for (const Type of ["glass", "liquid-glass"]) {
      for (const layout of ["custom", "plain", "stack"]) {
        function render(material) {
          return cardTemplate.render({
            children: [],
            findInstance(name) {
              return name === "Surface"
                ? {
                    getEnum: (key, values) => (key === "Material" ? values[material] : undefined),
                    type: "INSTANCE",
                  }
                : undefined;
            },
            getBoolean: () => true,
            getEnum: (key, values) => values[{ layout, Type }[key]],
            getSlot: () => undefined,
            getString: () => "",
          }).example;
        }
        assert.equal(render("Glass").type, Type);
        assert.equal(render("Glass").surface, undefined);
        assert.equal(render("Frosted").surface, "frosted");
      }
    }
  });

  it("passes the connected preview and its imports only in rich mode", async () => {
    for (const Mode of ["rich", "quiet", "standard"]) {
      const props = await example("reveal", { Mode }, swap());
      assert.deepEqual(props.media, Mode === "rich" ? preview : undefined);
    }
  });

  it("keeps unavailable catalog media visible and disables zoom", async () => {
    for (const state of ["selected", "default", "unavailable"]) {
      const props = await example("catalog", { state, zoomMedia: true }, swap());
      assert.deepEqual(props.media, preview);
      assert.equal(props.zoomMedia, state === "unavailable" ? undefined : true);
    }
    assert.equal((await example("catalog", { zoomMedia: false }, swap())).zoomMedia, undefined);
  });

  it("omits missing, unconnected, non-nestable and broken previews", async () => {
    for (const media of [
      undefined,
      { type: "ERROR" },
      { hasCodeConnect: () => false, type: "INSTANCE" },
      swap(preview, false),
      swap([]),
      swap([{ type: "ERROR" }]),
    ]) {
      assert.equal((await example("catalog", {}, media)).media, undefined);
      assert.equal((await example("reveal", { Mode: "rich" }, media)).media, undefined);
    }
  });
});
