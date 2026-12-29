// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import type { BackgroundOptions } from "../../effects/background";
import { LocaleProvider } from "../../layout/locale";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { Card } from "./Card";
import { CardAction, CardDescription, CardHeader, CardTitle } from "./CardParts";
import type { CardProps } from "./types";

afterEach(cleanup);

describe("Card", () => {
  it.each(["stack", "plain", "custom"] as const)(
    "keeps the built-in heading and body inset for %s content",
    (layout) => {
      render(
        <Card description="Description" layout={layout} title="Title">
          <span>Summary</span>
        </Card>,
      );
      const card = screen.getByRole("article");
      expect(card.classList).toContain("border-t-[length:var(--border-width,1px)]");
      expect(card.classList).not.toContain("border");
      expect(card.classList).toContain(layout === "plain" ? "gap-s" : "gap-md");
      expect(card.classList).toContain(layout === "plain" ? "px-md" : "p-md");
      if (layout === "plain") expect(card.classList).toContain("py-sm");
      expect(screen.getByText("Summary").parentElement?.classList).toContain("text-sm");
    },
  );

  it("keeps a plain caller composition flush and avoids an invisible ghost border", () => {
    render(
      <Card layout="plain" type="ghost">
        Content
      </Card>,
    );
    const card = screen.getByRole("article");
    expect(card.classList).toContain("p-0");
    expect(card.classList).not.toContain("border");
    expect(card.className).not.toContain("border-t-[");
  });

  it("selects the lens by type and respects an explicit material override", () => {
    const { rerender } = render(<Card title="Title" type="glass" />);
    const card = screen.getByRole("article");
    expect(card.dataset.material).toBe("glass");
    expect(card.classList).toContain("card-glass");
    expect(card.querySelector("filter")).toBeNull();
    rerender(<Card title="Title" type="liquid-glass" />);
    expect(card.querySelector("filter")).toBeTruthy();
    rerender(<Card surface="frosted" type="liquid-glass" />);
    expect(card.dataset.material).toBe("frosted");
    expect(card.classList).not.toContain("liquid-glass");
    expect(card.querySelector("filter")).toBeNull();
  });

  it("only offers the pointer and celebration in the card foreground", () => {
    expectTypeOf<keyof NonNullable<CardProps["foreground"]>>().toEqualTypeOf<
      "pointerCircle" | "celebration"
    >();
  });

  it("clips confetti without clipping overflowing card content or adding lift", () => {
    render(
      <Card allowOverflow composition="studio-glass" foreground={{ celebration: { burst: 0 } }}>
        Saved
      </Card>,
    );
    const card = screen.getByRole("article");
    expect(card.hasAttribute("foreground")).toBe(false);
    expect(card.dataset.interaction).toBe("static");
    expect(card.classList.contains("overflow-hidden")).toBe(false);
    expect(card.querySelector("canvas")?.parentElement?.classList.contains("overflow-hidden")).toBe(
      true,
    );
    expect(card.querySelector('[data-background-effect="mesh"]')).toBeTruthy();
  });

  it("keeps the pointer ring inside a slotted link without requiring background artwork", () => {
    vi.stubGlobal("matchMedia", () => ({
      addEventListener: vi.fn(),
      matches: true,
      removeEventListener: vi.fn(),
    }));
    try {
      render(
        <Card asChild foreground={{ pointerCircle: true }}>
          <a href="/work">Selected work</a>
        </Card>,
      );
      const link = screen.getByRole("link", { name: "Selected work" });
      expect(link.hasAttribute("foreground")).toBe(false);
      expect(link.querySelector("[data-layer]")).toBeNull();
      const ring = link.querySelector<HTMLElement>('[data-slot="mouse-circle"]');
      fireEvent.pointerMove(link, { clientX: 40, clientY: 15, pointerType: "mouse" });
      expect(ring?.style.opacity).toBe("1");
      fireEvent.pointerLeave(link);
      expect(ring?.style.opacity).toBe("0");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each([
    ["default", "shadow-md"],
    ["gradient", "shadow-md"],
    ["outline", "shadow-md"],
    ["subtle", "shadow-md"],
    ["elevated", "shadow-lg"],
    ["glass", "shadow-lg"],
    ["liquid-glass", "shadow-lg"],
    ["ghost", "shadow-none"],
  ] as const)("uses the resting shadow for %s", (type, shadow) => {
    render(<Card type={type} />);
    const classes = Array.from(screen.getByRole("article").classList);
    expect(classes.filter((name) => name.startsWith("shadow-"))).toEqual([shadow]);
  });

  it("allows the appearance or consumer to remove the default shadow", () => {
    const { rerender } = render(<Card appearance="none" />);
    const card = screen.getByRole("article");
    expect(card.classList.contains("shadow-md")).toBe(false);
    rerender(<Card className="shadow-none" />);
    expect(card.classList.contains("shadow-md")).toBe(false);
    expect(card.classList.contains("shadow-none")).toBe(true);
  });

  it("lets a flush composition remove the default padding and gap", () => {
    render(<Card className="gap-0 p-0" />);
    const classes = Array.from(screen.getByRole("article").classList);
    expect(classes.filter((name) => name.startsWith("gap-"))).toEqual(["gap-0"]);
    expect(classes.filter((name) => name.startsWith("p-"))).toEqual(["p-0"]);
  });

  it("uses only the requested density utilities when overriding stack spacing", () => {
    render(<Card className="gap-xs p-sm" />);
    const classes = Array.from(screen.getByRole("article").classList);
    expect(classes.filter((name) => name.startsWith("gap-"))).toEqual(["gap-xs"]);
    expect(classes.filter((name) => name.startsWith("p-"))).toEqual(["p-sm"]);
  });

  it("places custom content directly on the surface without body typography", () => {
    render(
      <Card layout="custom">
        <button type="button">Open case study</button>
      </Card>,
    );
    expect(screen.getByRole("button").parentElement).toBe(screen.getByRole("article"));
  });
  it("replaces content and actions while busy, then restores the card", () => {
    const onClick = vi.fn();
    const card = (loading: boolean) => (
      <Card
        description="Design research"
        effect="aurora"
        hoverEffect="spotlight"
        interaction="lift"
        loading={loading}
        loadingLabel="Loading project"
        onClick={onClick}
        tabIndex={0}
        title="Field guide"
        type="glass"
      >
        <button type="button">Open project</button>
      </Card>
    );
    const { rerender } = render(card(true));
    const surface = screen.getByRole("article");
    expect(surface.getAttribute("aria-busy")).toBe("true");
    expect(surface.dataset.interaction).toBe("static");
    expect(surface.dataset.hoverEffect).toBe("none");
    expect(surface.dataset.type).toBe("glass");
    expect(surface.dataset.effect).toBe("aurora");
    expect(surface.hasAttribute("tabindex")).toBe(false);
    expect(screen.getByRole("status").textContent).toBe("Loading project");
    expect(surface.querySelectorAll('[data-slot="skeleton"][aria-hidden="true"]')).toHaveLength(3);
    expect(screen.queryByText("Field guide")).toBeNull();
    expect(screen.queryByText("Design research")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.click(surface);
    expect(onClick).not.toHaveBeenCalled();

    rerender(card(false));
    expect(surface.hasAttribute("aria-busy")).toBe(false);
    expect(surface.dataset.interaction).toBe("lift");
    expect(screen.queryByRole("status")).toBeNull();
    expect(surface.querySelector('[data-slot="skeleton"]')).toBeNull();
    expect(screen.getByRole("heading").textContent).toBe("Field guide");
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("has a localized skeleton before data arrives and respects hidden slots", () => {
    const { rerender } = render(
      <LocaleProvider messages={{ ui: { card: { loading: "Yükleniyor" } } }}>
        <Card loading />
      </LocaleProvider>,
    );
    expect(screen.getByRole("status").textContent).toBe("Yükleniyor");
    expect(
      screen.getByRole("article").querySelectorAll('[data-slot="skeleton"]').length,
    ).toBeGreaterThan(0);
    rerender(
      <Card description="Hidden" loading showBody={false} showDescription={false} title="Guide" />,
    );
    expect(screen.getByRole("article").querySelectorAll('[data-slot="skeleton"]')).toHaveLength(1);
  });

  it("reserves a block for custom content and suppresses foreground effects", () => {
    const { container } = render(
      <Card data-testid="project" foreground={{ pointerCircle: true }} layout="custom" loading>
        <a href="#project">Open project</a>
      </Card>,
    );
    expect(screen.getByTestId("project").querySelector('[data-shape="block"]')).toBeTruthy();
    expect(container.querySelector('[data-slot="mouse-circle"]')).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("keeps a slotted link out of the tab order until ready", () => {
    const card = (loading: boolean) => (
      <Card asChild interaction="lift" loading={loading}>
        <a href="#guide">Read guide</a>
      </Card>
    );
    const { rerender } = render(card(true));
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("article").querySelector('[data-shape="block"]')).toBeTruthy();
    rerender(card(false));
    expect(screen.getByRole("link").getAttribute("href")).toBe("#guide");
  });

  it("renders title, description and body", () => {
    render(
      <Card description="Overview" title="Case study">
        Body copy
      </Card>,
    );
    expect(screen.getByRole("heading", { name: "Case study" })).toBeTruthy();
    expect(screen.getByText("Overview")).toBeTruthy();
    expect(screen.getByText("Body copy")).toBeTruthy();
  });

  it("hides the description and body when their show flags are false", () => {
    render(
      <Card description="Hidden" showBody={false} showDescription={false} title="Shown">
        Hidden body
      </Card>,
    );
    expect(screen.queryByText("Hidden")).toBeNull();
    expect(screen.queryByText("Hidden body")).toBeNull();
    expect(screen.getByText("Shown")).toBeTruthy();
  });

  it("exposes type and layout as data attributes", () => {
    const { container } = render(<Card layout="plain" type="liquid-glass" />);
    const card = container.querySelector("[data-slot='card']");
    expect(card?.getAttribute("data-type")).toBe("liquid-glass");
    expect(card?.getAttribute("data-layout")).toBe("plain");
    expect(card?.getAttribute("data-material")).toBe("glass");
    expect(card?.classList).toContain("liquid-glass");
    expect(card?.classList.contains("shadow-lg")).toBe(true);
  });

  it("keeps the selected finish when forwarding to a slotted link", () => {
    const { rerender } = render(
      <Card asChild type="liquid-glass">
        <a href="#city">City map</a>
      </Card>,
    );
    const link = screen.getByRole("link", { name: "City map" });
    expect(link.querySelector("filter")).toBeTruthy();
    rerender(
      <Card asChild type="glass">
        <a href="#city">City map</a>
      </Card>,
    );
    expect(screen.getByRole("link").querySelector("filter")).toBeNull();
    expect(screen.getByRole("link").classList).toContain("card-glass");
  });

  it("delays the whole card without delaying its artwork", () => {
    render(
      <Card animation="float" motion={{ delay: 200, type: "entrance" }} style={{ padding: 8 }} />,
    );
    const card = screen.getByRole("article");
    expect(card.dataset.motion).toBe("entrance");
    expect(card.style.animationDelay).toContain("200ms");
    expect(card.style.padding).toBe("8px");
    expect(card.querySelector<HTMLElement>('[data-layer="animation"]')?.style.animationDelay).toBe(
      "",
    );
  });

  it("renders no decoration layers by default", () => {
    const { container } = render(<Card title="Plain" />);
    expect(container.querySelector("[data-layer='border-accent']")).toBeNull();
    expect(container.querySelector("[data-slot='card-pattern']")).toBeNull();
    expect(container.querySelector("[data-layer=gradient]")).toBeNull();
    expect(container.querySelector("[data-slot='hover-spotlight']")).toBeNull();
  });

  it("draws the same background options directly inside the card and keeps the foreground unmasked", () => {
    const options: BackgroundOptions = {
      animation: "pulse",
      blur: "md",
      dots: { size: 19 },
      effect: "mesh",
      fill: "primary",
      gradient: { from: "accent", type: "linear" },
      grid: "wide",
      image: "topo",
      lighting: "ambient",
      lines: { angle: 30 },
      mask: "fixed-spotlight",
      overlay: "subtle",
      pattern: "waves",
    };
    render(<Card {...options} motion="entrance" title="Selected work" />);
    const card = screen.getByRole("article");
    expect(card.dataset).toMatchObject({
      backgroundAnimation: "pulse",
      fill: "primary",
      motion: "entrance",
    });
    expect(card.classList.contains("text-primary-foreground")).toBe(true);
    expect(card.querySelector('[data-slot="background"]')).toBeNull();
    for (const layer of [
      "animation",
      "blur",
      "custom-gradient",
      "dots",
      "effect",
      "fill",
      "grid",
      "image",
      "lighting",
      "lines",
      "mask",
      "overlay",
      "pattern",
    ]) {
      expect(card.querySelector(`[data-layer="${layer}"]`)?.getAttribute("aria-hidden")).toBe(
        "true",
      );
    }
    expect(
      card
        .querySelector<HTMLElement>('[data-layer="dots"]')
        ?.style.getPropertyValue("--layer-size"),
    ).toBe("19px");
    expect(card.outerHTML).not.toContain("[object Object]");
    expect(screen.getByRole("heading").closest("[aria-hidden]")).toBeNull();
  });

  it("keeps layers on a slotted link and respects the explicit fill and gradient", () => {
    render(
      <Card asChild fill="transparent" gradient="ocean" interaction="lift">
        <a href="/visit">Visit</a>
      </Card>,
    );
    const link = screen.getByRole("link", { name: "Visit" });
    expect(link.dataset.slot).toBe("card");
    expect(link.dataset.hover).toBe("lift");
    expect(link.querySelector('[data-layer="gradient"]')).toBeTruthy();
    expect(link.querySelector('[data-layer="fill"]')?.classList.contains("bg-transparent")).toBe(
      true,
    );
    expect(screen.queryByRole("article")).toBeNull();
  });

  it("leaves page artwork off ordinary cards and draws each card pattern once", () => {
    render(
      <ThemeScopeProvider background={{ effect: "orbs", fill: "primary", pattern: "noise" }}>
        <Card />
        <Card pattern="dots" />
      </ThemeScopeProvider>,
    );
    const [plain, dotted] = screen.getAllByRole("article");
    expect(plain?.hasAttribute("data-pattern")).toBe(false);
    expect(plain?.querySelector("[data-layer]")).toBeNull();
    expect(dotted?.getAttribute("data-pattern")).toBe("dots");
    expect(dotted?.querySelectorAll('[data-layer="pattern"]')).toHaveLength(1);
    expect(dotted?.querySelector('[data-slot="card-pattern"]')).toBeTruthy();
  });

  it("keeps an ordinary card static until interaction is requested", () => {
    render(<Card title="Project overview" />);
    expect(screen.getByRole("article").getAttribute("data-interaction")).toBe("static");
    expect(screen.getByRole("article").hasAttribute("data-hover")).toBe(false);
    expect(screen.getByRole("article").hasAttribute("data-material")).toBe(false);
  });

  it("keeps an interactive card link native and marks it for the optional press treatment", () => {
    render(
      <Card asChild interaction="lift">
        <a href="/project">Explore the project</a>
      </Card>,
    );
    const link = screen.getByRole("link", { name: "Explore the project" });
    expect(link.getAttribute("href")).toBe("/project");
    expect(link.getAttribute("data-hover")).toBe("lift");
    expect(link.getAttribute("data-interaction")).toBe("lift");
  });

  it("adds an accent bar, pattern, gradient and spotlight layer when asked, hidden from assistive tech", () => {
    const { container } = render(
      <Card
        borderAccent="left"
        gradient="accent-glow"
        hoverEffect="spotlight"
        pattern="grid"
        title="Decorated"
      />,
    );
    expect(container.querySelector("[data-layer=gradient]")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(container.querySelector("[data-border-accent=left]")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
    for (const slot of ["card-pattern", "hover-spotlight"]) {
      const layer = container.querySelector(`[data-slot='${slot}']`);
      expect(layer?.getAttribute("aria-hidden")).toBe("true");
    }
    expect(screen.getByRole("heading", { name: "Decorated" })).toBeTruthy();
  });

  it("exposes appearance, hover effect, motion and accent as data attributes", () => {
    const { container } = render(
      <Card appearance="header" borderAccent="top" hoverEffect="glow-and-tilt" motion="float" />,
    );
    const card = container.querySelector("[data-slot='card']");
    expect(card?.getAttribute("data-appearance")).toBe("header");
    expect(card?.getAttribute("data-hover-effect")).toBe("glow-and-tilt");
    expect(card?.getAttribute("data-motion")).toBe("float");
    expect(card?.querySelector("[data-border-accent=top]")).not.toBeNull();
  });

  it("moves the spotlight with a mouse and leaves it for touch", () => {
    const { container } = render(<Card hoverEffect="spotlight" title="Glow" />);
    const card = container.querySelector<HTMLElement>("[data-slot='card']") as HTMLElement;
    fireEvent.pointerMove(card, { clientX: 40, clientY: 12, pointerType: "mouse" });
    expect(card.style.getPropertyValue("--spot-x")).toBe("40px");
    fireEvent.pointerMove(card, { clientX: 90, clientY: 12, pointerType: "touch" });
    expect(card.style.getPropertyValue("--spot-x")).toBe("40px");
  });

  it("lends its surface to a link with asChild", () => {
    render(
      <Card asChild>
        <a href="/work">Selected work</a>
      </Card>,
    );
    const link = screen.getByRole("link", { name: "Selected work" });
    expect(link.getAttribute("data-slot")).toBe("card");
    expect(link.className).toContain("rounded-xl");
  });

  it("composes a header with an action from its parts", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Visitors</CardTitle>
          <CardDescription>Last 30 days</CardDescription>
          <CardAction>+12%</CardAction>
        </CardHeader>
      </Card>,
    );
    expect(screen.getByRole("heading", { name: "Visitors" })).toBeTruthy();
    expect(screen.getByText("+12%").getAttribute("data-slot")).toBe("card-action");
  });

  it("paints a surface and a border effect on a slotted link", () => {
    const options: BackgroundOptions = { borderEffect: "beam", surface: "metallic" };
    render(
      <Card {...options} asChild>
        <a href="/work">Selected work</a>
      </Card>,
    );
    const link = screen.getByRole("link", { name: "Selected work" });
    expect(link.getAttribute("data-material")).toBe("metallic");
    expect(link.hasAttribute("surface")).toBe(false);
    expect(link.hasAttribute("borderEffect")).toBe(false);
    expect(link.getAttribute("data-border-effect")).toBe("beam");
    expect(link.getAttribute("data-effect-allow-continuous")).toBe("1");
  });

  it("lets a surface override the finish without changing the preset artwork or border", () => {
    const { rerender } = render(<Card composition="studio-glass" surface="frosted" />);
    const card = screen.getByRole("article");
    expect(card.dataset.material).toBe("frosted");
    expect(card.dataset.borderEffect).toBe("gradient");
    expect(card.querySelector('[data-background-effect="mesh"]')).toBeTruthy();
    rerender(<Card composition="studio-glass" surface="none" type="glass" />);
    expect(card.dataset.material).toBeUndefined();
    expect(card.classList).not.toContain("liquid-glass");
  });

  it("draws a composition as atmosphere, light, material and border", () => {
    const { container } = render(<Card composition="studio-glass" title="Glass" />);
    const card = screen.getByRole("article");
    expect(card.getAttribute("data-material")).toBe("glass");
    expect(card.getAttribute("data-border-effect")).toBe("gradient");
    expect(card.className).toContain("overflow-hidden");
    const effect = container.querySelector("[data-background-effect='mesh']");
    expect(effect?.getAttribute("aria-hidden")).toBe("true");
    const light = container.querySelector("[data-slot='card-lighting']");
    expect(light?.getAttribute("data-lighting")).toBe("directional");
    expect(light?.getAttribute("aria-hidden")).toBe("true");
  });

  it("keeps edge light on the surface and allows luminous to override a preset border", () => {
    const { container } = render(<Card borderEffect="luminous" composition="premium-beam" />);
    const card = screen.getByRole("article");
    expect(card.getAttribute("data-lighting")).toBe("edge");
    expect(card.dataset.borderEffect).toBe("luminous");
    expect(container.querySelector("[data-slot='card-lighting']")).toBeNull();
  });
});
