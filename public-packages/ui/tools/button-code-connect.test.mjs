import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { before, describe, it } from "node:test";

import { nestedExample } from "../src/__mocks__/nested-example.figma.helpers.ts";

// Code Connect supplies this virtual module when it executes the template.
const figma = () => ({
  code: (strings, ...values) => ({
    sections: [{ code: String.raw(strings, ...values), type: "CODE" }],
  }),
  helpers: {
    react: {
      renderProp: (name, value) => (value === undefined ? "" : ` ${name}=${JSON.stringify(value)}`),
    },
  },
});

function button({ variant = "primary", size = "md", ...props } = {}) {
  const values = { size, variant, ...props };
  return {
    getBoolean: () => false,
    getEnum: (name, options) => options[values[name]],
    getInstanceSwap(name) {
      if (!values[name]) return { type: "ERROR" };
      return {
        getEnum: (key, options) =>
          key === (name === "Decoration" ? name : "Effect") ? options[values[name]] : undefined,
        type: "INSTANCE",
      };
    },
    getString: (name) => (name === "Label" ? "Apply" : "Saving"),
    symbolId: "118:1103",
  };
}

describe("Button Code Connect effects", () => {
  let template;
  before(async () => {
    const hooks = registerHooks({
      resolve(name, context, next) {
        if (name === "figma") {
          const source = `export default (${figma})()`;
          return { shortCircuit: true, url: `data:text/javascript,${encodeURIComponent(source)}` };
        }
        return next(name.endsWith(".figma.helpers") ? `${name}.ts` : name, context);
      },
    });
    try {
      const { buttonTemplate } = await import("../src/actions/button/Button.figma.helpers.ts");
      template = buttonTemplate;
    } finally {
      hooks.deregister();
    }
  });

  it("keeps Aurora and a luminous edge together inside an action slot", () => {
    const instance = button({ "Border effect": "Luminous", Effect: "Aurora" });
    const [part] = nestedExample(instance, template);
    assert.match(part.code, /effect="aurora"/);
    assert.match(part.code, /borderEffect="luminous"/);
  });

  it("chooses the face, border and hover separately on interactive controls", () => {
    const instance = button({
      "Border effect": "Beam start",
      Decoration: "Luminous",
      Effect: "Shimmer",
    });
    const { code } = template.render(instance, "sweep").example.sections[0];
    assert.match(code, /effect="shimmer"/);
    assert.match(code, /borderEffect="beam"/);
    assert.match(code, /hoverEffect="sweep"/);
  });

  it("handles old decorations and missing swaps", () => {
    const render = (props) => template.render(button(props)).example.sections[0].code;
    assert.match(render({ Decoration: "Aurora", Effect: "None" }), /effect="aurora"/);
    assert.match(
      render({ "Border effect": "None", Decoration: "Luminous" }),
      /borderEffect="luminous"/,
    );
    assert.match(render({ "Border effect": "Shine midpoint" }), /borderEffect="shine"/);
    assert.match(render({ "Border effect": "Reflective" }), /borderEffect="gradient"/);
    assert.match(render({ "Border effect": "Shimmer sweep" }), /borderEffect="beam"/);
    assert.doesNotMatch(render({}), /borderEffect=|effect=/);
  });

  it("omits inactive decorations without dropping the loading label or glass variant", () => {
    for (const state of ["disabled", "loading", "unstyled"]) {
      const instance = button({
        [state]: true,
        "Border effect": "Gradient",
        Decoration: "Glass",
        Effect: "Spotlight",
      });
      const { code } = template.render(instance, "lift").example.sections[0];
      assert.doesNotMatch(code, /borderEffect=|effect=|hoverEffect=/);
      if (state === "loading") assert.match(code, /loadingLabel="Saving"/);
      if (state !== "unstyled") assert.match(code, /variant="glass"/);
    }
  });
});
