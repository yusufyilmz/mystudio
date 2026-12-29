import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { after, before, describe, it } from "node:test";

// Inspect the React props passed to Code Connect, including nested import sections.
const runtime = `data:text/javascript,${encodeURIComponent(`
  export default {
    code: (_, ...props) => Object.fromEntries(props),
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

describe("Card Code Connect media", () => {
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
