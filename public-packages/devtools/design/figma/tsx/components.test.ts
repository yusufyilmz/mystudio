import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { buildComponents } from "./components.ts";

describe("Figma TSX component catalog", () => {
  it("uses the package API, including re-exports, CVA variants, union props and Code Connect masters", () => {
    const components = buildComponents(resolve(import.meta.dirname, "../../../../.."));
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
});
