import { describe, expect, it } from "vitest";

import { type DesignLayer, generate, type Library } from "./generate.ts";

const library: Library = {
  Badge: {
    ids: ["199:2260"],
    path: "@mystudio/ui/badge",
    props: { children: "node", variant: ["outline", "secondary"] },
    required: [],
  },
  Button: {
    ids: ["118:1103"],
    path: "@mystudio/ui/button",
    props: {
      children: "node",
      disabled: "boolean",
      effect: ["aurora", "spotlight"],
      loading: "boolean",
      size: ["md", "icon-sm"],
      startIcon: "node",
      variant: ["primary", "outline", "glass"],
    },
    required: [],
  },
  Card: {
    ids: [],
    path: "@mystudio/ui/card",
    props: { children: "node", title: "node", type: ["glass", "outline"] },
    required: [],
  },
  Example: {
    ids: [],
    path: "@mystudio/ui/example",
    props: { count: "number" },
    required: ["items"],
  },
  Input: {
    ids: [],
    path: "@mystudio/ui/input",
    props: { disabled: "boolean", placeholder: "string", textarea: "boolean" },
    required: [],
  },
};
function layer(
  master: string,
  props: DesignLayer["props"] = {},
  children: DesignLayer[] = [],
): DesignLayer {
  return { children, id: "42", master, name: "Overridden", props, type: "INSTANCE" };
}
const button = layer("MyDevStudio / Button", {
  disabled: "true",
  "Label#118:291": 'Kaydet <>& " } {hack()',
  size: "MD",
  variant: "Outline",
});
const render = (...nodes: DesignLayer[]) => generate(nodes, library, "Checkout");

describe("Figma TSX", () => {
  it("uses the master and typed public prop values, escapes labels and deduplicates imports", () => {
    const result = render(button, button);
    expect(result.code.match(/from "@mystudio\/ui\/button"/g)).toHaveLength(1);
    expect(result.code).toContain('variant="outline"');
    expect(result.code).toContain('size="md"');
    expect(result.code).toMatch(/ disabled[ />]/);
    expect(result.code).toContain(`{${JSON.stringify(button.props["Label#118:291"])}}`);
    expect(result.warnings).toEqual([]);
  });
  it("retains nested instances and semantic variable settings on the containing auto layout", () => {
    const nested = layer("MyDevStudio / Badge", { Label: "New", Type: "secondary" });
    const result = render({
      ...layer("", {}, [nested, button]),
      classes: ["flex", "flex-col"],
      style: { backgroundColor: "var(--card)", gap: "var(--spacing-md)" },
      type: "FRAME",
    });
    expect(result.code).toContain('className="flex flex-col"');
    expect(result.code).toContain('gap: "var(--spacing-md)"');
    expect(result.code).toContain('<Badge variant="secondary">{"New"}</Badge>');
    expect(result.code).toContain("<Button");
  });
  it("applies per-family Code Connect choices and nested effects", () => {
    const effect = { ...layer("Button effect", { Effect: "Aurora" }), name: "Effect" };
    const { code } = render(
      layer("Card", { Body: "Content", Title: "Pay", Type: "glass" }),
      layer("Button", { Label: "OK" }, [effect]),
      layer("Input", { state: "disabled", Text: "Note", type: "textarea" }),
    );
    expect(code).toContain('type="glass"');
    expect(code).toContain('{"Content"}');
    expect(code).toContain('effect="aurora"');
    expect(code).toContain('placeholder="Note"');
    expect(code).toContain(" textarea");
    expect(code).not.toContain('type="textarea"');
  });
  it("leaves required data typed for the caller and rejects unrecognized props", () => {
    const result = render(
      layer("Example", { count: "42", dangerouslySetInnerHTML: "x", onClick: "alert()" }),
      layer("Button", { variant: "Invisible" }),
    );
    expect(result.code).toContain("count={42}");
    expect(result.code).toContain('ComponentProps<typeof Example>["items"]');
    expect(result.code).not.toMatch(/alert|dangerously|Invisible/);
    expect(result.warnings.join(" ")).toMatch(/items/);
    expect(result.warnings.join(" ")).toMatch(/Invisible/);
  });
  it("does not mistake arbitrary layers or colliding file-local IDs for controls", () => {
    const result = render(
      { ...layer("Unknown"), masterId: "118:1103", name: "Button" },
      { ...layer("", {}, [button]), name: "Badge", type: "FRAME" },
    );
    expect(result.code.match(/<Button\b/g)).toHaveLength(1);
    expect(result.code).not.toContain("<Badge");
    expect(result.warnings.join(" ")).toContain("Unknown");
  });
  it("keeps toggle state without nesting the instance used for its glyph", () => {
    const toggles = {
      ids: [],
      path: "@mystudio/ui/checkbox",
      props: {
        "aria-label": "string",
        checked: "boolean",
        children: "node",
        defaultChecked: "boolean",
      },
      required: [],
    } as const;
    const { code } = generate(
      [
        layer("Checkbox", { Label: "OK", state: "checked" }, [layer("Checkbox")]),
        layer("Checkbox", { state: "indeterminate" }),
        layer("Switch", { state: "off" }),
      ],
      {
        Checkbox: { ...toggles, ids: [], required: [] },
        Switch: { ...toggles, ids: [], path: "@mystudio/ui/switch", required: [] },
      },
      "Toggles",
    );
    expect(code.match(/<Checkbox/g)).toHaveLength(2);
    expect(code).toContain('aria-label="OK"');
    expect(code).toContain("defaultChecked");
    expect(code).toContain('checked="indeterminate"');
    expect(code).toContain("defaultChecked={false}");
    expect(code).toContain('NonNullable<ComponentProps<typeof Switch>["aria-label"]>');
  });
  it("requires a label on icon sizes and drops hidden card content", () => {
    const result = render(
      layer("Button", { size: "Icon SM" }),
      layer("Card", { Body: "Invisible", "Show body": false }),
    );
    expect(result.code).toContain('NonNullable<ComponentProps<typeof Button>["aria-label"]>');
    expect(result.code).not.toContain("Invisible");
  });
  it("handles unknown icons and never injects hostile component names", () => {
    const result = render(
      layer("Button", { Label: "Search", size: "icon-sm" }, [
        { ...layer("Icon / Missing"), slot: "startIcon" },
      ]),
    );
    expect(result.code).toContain('aria-label="Search"');
    expect(result.code).toContain("ReactNode");
    expect(result.code).not.toContain("Missing");
    expect(() => generate([button], library, "Bad() {}")).toThrow();
    expect(generate([button], library, "Button").code).toContain("function ButtonView(");
  });
});
