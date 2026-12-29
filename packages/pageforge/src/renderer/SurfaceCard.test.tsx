import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it } from "vitest";

import { pageForgeSectionDraftSchema } from "@internal/types/page";

import { id } from "../__mocks__/fixtures";
import { readSection, serializeSection } from "../document/sections/documents";
import { ComposedSection } from "./ComposedSection";

function section(card: object, background?: object) {
  return pageForgeSectionDraftSchema.parse({
    document: {
      background,
      content: [
        {
          actions: [
            {
              destination: { type: "external", url: "https://example.com/learn" },
              id: id(3),
              kind: "button",
              label: "Learn more",
            },
          ],
          body: "Studio walks",
          card,
          description: "Oslo",
          id: id(2),
          kind: "card",
          media: { alt: "Portrait", assetId: id(4) },
          title: "Book club",
        },
      ],
      kind: "composition",
      schemaVersion: 2,
    },
    id: id(1),
  });
}

function html(card: object, background?: object) {
  const saved = readSection(serializeSection(section(card, background)));
  return renderToStaticMarkup(
    <ComposedSection
      assetUrl={(value) => `/images/${value}`}
      hrefForPage={() => undefined}
      section={saved}
      width="contained"
    />,
  );
}

describe("Saved card and background presentation", () => {
  it.each(["glass", "liquid-glass"])("preserves %s after saving and reopening a card", (type) => {
    const markup = html({ type });
    expect(markup).toContain(`data-type="${type}"`);
    expect(markup).toContain('data-material="glass"');
    expect(markup).toContain(type === "glass" ? "card-glass" : "liquid-glass");
    expect(markup.includes("<filter")).toBe(type === "liquid-glass");
  });

  it("renders current borders after saving and reopening old surface choices", () => {
    const markup = html({ borderEffect: "shimmer" }, { borderEffect: "reflective" });
    expect(markup).toContain('data-border-effect="beam"');
    expect(markup).toContain('data-border-effect="gradient"');
  });

  it("combines a saved motion and delay without changing the saved format", () => {
    const markup = html({ motion: "entrance", motionDelay: 240 });
    expect(markup).toContain('data-motion="entrance"');
    expect(markup).toContain("animation-delay:calc(240ms * var(--motion-scale, 1))");
    expect(html({ motion: "pulse" })).toContain('data-motion="pulse"');
    expect(html({ motionDelay: 100 })).toBe(html({}));
  });

  it("converts saved card edge settings without leaking the original attributes", () => {
    const markup = html({
      accent: "bottom",
      accentGradient: { from: "accent", to: "primary" },
      accentSize: 5,
    });
    expect(markup).toContain('data-border-accent="bottom"');
    expect(markup).toContain("height:5px");
    expect(markup).toContain("linear-gradient(90deg, var(--accent), var(--primary))");
    expect(markup).not.toContain("accentSize=");
    expect(html({ accent: "off", accentSize: 5 })).toBe(html({}));
    expect(html({ accentGradient: { from: "primary" } })).toBe(html({}));
  });

  it("reads a saved accent backdrop as accent-glow and drops none", () => {
    const glow = html({ gradient: "accent-glow" });
    expect(glow).toContain('data-layer="gradient"');
    expect(html({ backdrop: "accent" })).toBe(glow);
    expect(html({ backdrop: "none" })).toBe(html({}));
    expect(html({ backdrop: "accent", gradient: "ocean" })).toBe(html({ gradient: "ocean" }));
  });

  it.each(["primary", "accent"])(
    "maps a saved %s spotlight and shimmer to shared effects",
    (spotlight) => {
      const markup = html({ shimmer: true, spotlight });
      expect(markup).toContain('data-hover-effect="spotlight"');
      expect(markup).toContain('data-border-effect="beam"');
    },
  );

  it("keeps explicit choices ahead of saved switches", () => {
    const markup = html({
      borderEffect: "luminous",
      hoverEffect: "glow",
      shimmer: true,
      spotlight: "accent",
    });
    expect(markup).toContain('data-hover-effect="glow"');
    expect(markup).toContain('data-border-effect="luminous"');
  });

  it("renders a saved off pattern the same as an omitted pattern", () => {
    const markup = html({ pattern: "off" });
    expect(markup).toBe(html({}));
    expect(markup).not.toContain("data-pattern=");
    expect(markup).not.toContain('data-layer="pattern"');
  });

  it.each(["dots", "grid"])("preserves the saved %s card pattern", (pattern) => {
    const markup = html({ pattern });
    expect(markup).toContain(`data-pattern="${pattern}"`);
    expect(markup.match(/data-layer="pattern"/g)).toHaveLength(1);
  });

  it.each([
    [
      {
        kind: "content",
        layout: "overlay",
        overlay: "heavy",
        size: "lg",
        tone: "media",
        treatment: "gradient",
      },
      'data-slot="card-content-scrim"',
    ],
    [{ kind: "project" }, 'data-slot="card-project"'],
    [{ kind: "reveal", style: "rich" }, 'data-slot="reveal-card"'],
    [{ defaultOpen: true, kind: "text" }, 'data-slot="card-text-reveal"'],
    [{ kind: "tools" }, 'data-slot="card-tools"'],
    [{ kind: "hover", width: "wide" }, "data-card-preview"],
  ] as const)(
    "retains authored slots, validated actions and surface options for %o",
    (presentation, marker) => {
      const card = {
        accent: "left",
        accentGradient: { from: "primary", to: "accent" },
        accentSize: 6,
        appearance: "muted",
        layout: "custom",
        presentation,
        type: "glass",
      };
      const markup = html(card);
      for (const text of [
        marker,
        'data-appearance="muted"',
        'data-type="glass"',
        'data-layout="custom"',
        "width:6px",
        "var(--primary)",
        "Book club",
        "Studio walks",
        "Portrait",
        "Oslo",
      ])
        expect(markup).toContain(text);
      expect(markup.match(/href="https:\/\/example.com\/learn"/g)).toHaveLength(1);
      expect(html({ ...card, showBody: false, showDescription: false })).not.toMatch(
        /Oslo|Portrait|Studio walks|Learn more/,
      );
      expect(html({ ...card, showBody: false })).toContain("Book club");
    },
  );

  it("restores every decorative layer independently of the foreground", () => {
    const background = {
      customGradient: { height: 80, opacity: 0.4, type: "linear", width: 65 },
      image: "topo",
      lines: { size: 15 },
      mask: { radius: 80 },
      surface: "muted",
    };
    const visible = html({}, background);
    expect(visible).toContain("background-size:65% 80%");
    expect(visible).toContain("opacity:0.4");
    expect(visible).toContain('data-background-image="topo"');
    const hidden = html({}, { ...background, enabled: false });
    expect(hidden).not.toContain('data-slot="background"');
    expect(hidden).toContain("Portrait");
    const layer = html(
      {},
      { ...background, customGradient: { ...background.customGradient, display: false } },
    );
    expect(layer).not.toContain('data-layer="custom-gradient"');
    expect(layer).toContain('data-background-image="topo"');
  });

  it("uses the existing description for project teams and content bylines, respecting visibility", () => {
    for (const [presentation, marker] of [
      [{ descriptionRole: "team", kind: "project" }, /<p[^>]*text-xs[^>]*>Oslo<\/p>/],
      [{ descriptionRole: "author", kind: "content" }, /<footer[^>]*>.*Oslo.*<\/footer>/],
      [{ descriptionRole: "metadata", kind: "content" }, /<footer[^>]*>.*Oslo.*<\/footer>/],
    ] as const) {
      const markup = html({ presentation });
      expect(markup).toMatch(marker);
      expect(markup.match(/Oslo/g)).toHaveLength(1);
      expect(html({ presentation, showDescription: false })).not.toContain("Oslo");
    }
  });

  it("rejects incompatible card options, raw CSS and invalid gradient geometry", () => {
    for (const card of [
      { presentation: { kind: "text", size: "sm" } },
      { presentation: { kind: "content", overlay: "alien" } },
      { accentGradient: "url(private)" },
      { accentSize: -1 },
    ])
      expect(() => section(card)).toThrow();
    for (const field of [{ width: 0 }, { height: -1 }, { opacity: 2 }, { display: "no" }])
      expect(() => section({}, { customGradient: { ...field, type: "linear" } })).toThrow();
  });
});
