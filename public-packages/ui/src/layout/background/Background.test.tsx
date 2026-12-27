// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { type BackgroundOptions, backgroundEffects } from "../../effects/background";
import { customGradientImage } from "../../effects/background/BackgroundLayers";
import { fakeScrollBox } from "../../hooks/scroll/testing";
import { Background } from "./Background";
import type { BackgroundProps, ForegroundOptions } from "./types";

function layer(container: HTMLElement, name: string) {
  return container.querySelector(`[data-layer="${name}"]`);
}

describe("Background", () => {
  it("can hide the accent without removing the full border", () => {
    const { container } = render(<Background borderAccent="none" borderEffect="gradient" />);
    expect(layer(container, "border-accent")).toBeNull();
    expect(container.querySelector('[data-border-effect="gradient"]')).not.toBeNull();
  });

  it.each([
    ["left", "width"],
    ["right", "width"],
    ["top", "height"],
    ["bottom", "height"],
  ] as const)("draws a custom %s accent alongside a border effect", (position, dimension) => {
    const { container } = render(
      <Background
        borderAccent={{ gradient: "linear-gradient(red, blue)", position, size: 7 }}
        borderEffect="beam"
      />,
    );
    const bar = container.querySelector<HTMLElement>('[data-layer="border-accent"]');
    expect(bar?.dataset.borderAccent).toBe(position);
    expect(bar?.style[dimension]).toBe("7px");
    expect(bar?.style.background).toContain("linear-gradient");
    expect(bar?.closest('[data-border-effect="beam"]')).not.toBeNull();
  });

  it.each(["beam", "luminous"] as const)(
    "shares the %s border and pointer spotlight with Card",
    (borderEffect) => {
      const move = vi.fn();
      render(
        <Background
          borderEffect={borderEffect}
          data-testid="surface"
          hoverEffect="spotlight"
          onPointerMove={move}
        />,
      );
      const root = screen.getByTestId("surface");
      expect(root.dataset.borderEffect).toBe(borderEffect);
      expect(root.dataset.effectAllowContinuous).toBe("1");
      expect(root.querySelector('[data-slot="hover-spotlight"]')).not.toBeNull();
      fireEvent.pointerMove(root, { clientX: 56, clientY: 19, pointerType: "mouse" });
      expect(root.style.getPropertyValue("--spot-x")).toBe("56px");
      expect(move).toHaveBeenCalledOnce();
    },
  );

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        addEventListener: vi.fn(),
        matches: false,
        removeEventListener: vi.fn(),
      })),
    );
  });

  it("renders only the fill layer by default and keeps children in the accessibility tree", () => {
    const { container } = render(<Background>Content</Background>);
    const root = container.querySelector('[data-slot="background"]');

    expect(root?.querySelectorAll("[data-layer]")).toHaveLength(1);
    expect(layer(container, "fill")?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("Content").closest("[aria-hidden='true']")).toBeNull();
  });

  it("marks every decorative layer as hidden and non-pointer", () => {
    const { container } = render(
      <Background blur="md" effect="aurora" image="rings" overlay="subtle" pattern="dots">
        Content
      </Background>,
    );
    for (const name of ["blur", "effect", "image", "overlay", "pattern"]) {
      const element = layer(container, name);
      expect(element?.getAttribute("aria-hidden")).toBe("true");
      expect(element?.className).toContain("pointer-events-none");
    }
  });

  it("names the effect and image on their layers so the stylesheet can draw them", () => {
    const { container, rerender } = render(
      <Background effect="aurora" image="topo">
        Content
      </Background>,
    );
    expect(layer(container, "effect")?.getAttribute("data-background-effect")).toBe("aurora");
    expect(layer(container, "image")?.getAttribute("data-background-image")).toBe("topo");
    rerender(<Background effect="grid">Content</Background>);
    expect(layer(container, "effect")?.getAttribute("data-background-effect")).toBe("grid");
    expect(layer(container, "effect")?.querySelector("svg")).toBeNull();
  });

  it("draws the orbit artwork inside the milky-way effect", () => {
    const { container } = render(<Background effect="milky-way">Content</Background>);
    const artwork = layer(container, "effect")?.querySelector("svg");
    expect(artwork?.querySelectorAll("ellipse")).toHaveLength(3);
  });

  it("draws two orbit rings inside the login-orbit effect and none for platform", () => {
    const { container, rerender } = render(<Background effect="login-orbit">Content</Background>);
    const artwork = layer(container, "effect")?.querySelector("svg");
    expect(artwork?.querySelectorAll("ellipse")).toHaveLength(2);

    rerender(<Background effect="platform">Content</Background>);
    expect(layer(container, "effect")?.getAttribute("data-background-effect")).toBe("platform");
    expect(layer(container, "effect")?.querySelector("svg")).toBeNull();
  });

  it("draws eclipse, folded light and the portfolio halo behind the content", () => {
    for (const effect of ["eclipse", "folded-light", "portfolio-halo"] as const) {
      const { container, unmount } = render(<Background effect={effect}>Content</Background>);
      const artwork = layer(container, "effect");
      expect(artwork?.getAttribute("data-background-effect")).toBe(effect);
      expect(artwork?.getAttribute("aria-hidden")).toBe("true");
      expect(backgroundEffects).toContain(effect);
      unmount();
    }
  });

  it("draws the home-orbit light without orbit rings", () => {
    const { container } = render(<Background effect="home-orbit">Content</Background>);
    const artwork = layer(container, "effect");

    expect(artwork?.getAttribute("data-background-effect")).toBe("home-orbit");
    expect(artwork?.getAttribute("aria-hidden")).toBe("true");
    expect(artwork?.querySelector(".hero-orbit")).toBeNull();
    expect(backgroundEffects).toContain("home-orbit");
  });

  it.each(["aurora", "mesh", "orbs", "orbit", "orbit-beam", "fold", "halo"] as const)(
    "keeps %s behind the content and out of the accessibility tree",
    (effect) => {
      const { container } = render(<Background effect={effect}>Page title</Background>);
      const artwork = layer(container, "effect");
      expect(backgroundEffects).toContain(effect);
      expect(artwork?.getAttribute("data-background-effect")).toBe(effect);
      expect(artwork?.getAttribute("aria-hidden")).toBe("true");
      expect(artwork?.classList.contains("pointer-events-none")).toBe(true);
      expect(screen.getByText("Page title").closest("[aria-hidden]")).toBeNull();
    },
  );

  it("applies motion and delay to the root independently of animation", () => {
    const { container, rerender } = render(
      <Background animation="pulse" motion={{ delay: 350, type: "fade-in" }} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.motion).toBe("fade-in");
    expect(root.classList.contains("motion-reveal")).toBe(true);
    expect(root.style.animationDelay).toContain("350ms");
    expect(layer(container, "animation")?.className).toContain("motion-pulse");
    rerender(<Background motion="float" />);
    expect(root.dataset.motion).toBe("float");
    expect(root.style.animationDelay).toBe("");
    expect(layer(container, "animation")).toBeNull();
  });

  it("adds the animation class only to its own artwork layer", () => {
    const { container } = render(<Background animation="pulse">Content</Background>);
    expect(container.firstElementChild?.hasAttribute("data-animation")).toBe(false);
    expect(container.firstElementChild?.getAttribute("data-background-animation")).toBe("pulse");
    expect(layer(container, "animation")?.className).toContain("motion-pulse");
    expect(layer(container, "fill")?.className).not.toContain("motion-");
  });

  it("takes a flat set of background options and keeps the foreground readable", () => {
    const options: BackgroundOptions = {
      effect: "aurora",
      fill: "primary",
      gradient: { from: "accent", type: "linear" },
      lighting: "ambient",
      pattern: "stripes",
    };
    const { container } = render(<Background {...options} />);
    const root = container.querySelector('[data-slot="background"]');
    expect(root?.classList.contains("text-primary-foreground")).toBe(true);
    expect(layer(container, "fill")?.classList.contains("bg-primary")).toBe(true);
    expect(layer(container, "custom-gradient")).not.toBeNull();
    expect(layer(container, "gradient")).toBeNull();
    expect(layer(container, "lighting")?.getAttribute("data-lighting")).toBe("ambient");
    expect(layer(container, "pattern")).not.toBeNull();
  });

  it("renders a named gradient in a single layer", () => {
    const { container } = render(<Background gradient="primary">Content</Background>);
    expect(layer(container, "gradient")).not.toBeNull();
    expect(layer(container, "custom-gradient")).toBeNull();
  });

  it("limits the gradient to its own geometry and opacity and hides just that layer", () => {
    const paint = { height: 75, opacity: 0.6, type: "linear", width: 65, x: 25, y: 30 } as const;
    const view = render(<Background dots="wide" gradient={paint} />);
    const gradient = layer(view.container, "custom-gradient") as HTMLElement;
    expect(gradient.style.backgroundSize).toBe("65% 75%");
    expect(gradient.style.backgroundPosition).toBe("25% 30%");
    expect(gradient.style.opacity).toBe("0.6");
    view.rerender(<Background dots="wide" gradient={{ ...paint, display: false }} />);
    expect(layer(view.container, "custom-gradient")).toBeNull();
    expect(layer(view.container, "dots")).not.toBeNull();
  });

  it("builds custom gradients from semantic roles only", () => {
    const image = customGradientImage({ from: "secondary", to: "info", type: "linear" });
    expect(image).toBe("linear-gradient(135deg, var(--secondary), var(--info))");
    expect(customGradientImage({ type: "radial", x: 200, y: -4 })).toContain(
      "ellipse 70% 100% at 100% 0%",
    );
    expect(customGradientImage({ type: "layered-radial" })).not.toMatch(/#|rgb/);
  });

  it("moves the cursor spotlight with the mouse and resets when the pointer leaves", () => {
    const { container } = render(<Background mask="cursor-spotlight">Content</Background>);
    const root = container.querySelector<HTMLElement>('[data-slot="background"]');
    const mask = layer(container, "mask");
    if (!root || !mask) throw new Error("Expected the cursor mask and root");

    root.getBoundingClientRect = () =>
      ({
        bottom: 100,
        height: 100,
        left: 0,
        right: 200,
        top: 0,
        width: 200,
        x: 0,
        y: 0,
      }) as DOMRect;
    const move = createEvent.pointerMove(root, { clientX: 50, clientY: 25 });
    Object.defineProperty(move, "pointerType", { value: "mouse" });
    fireEvent(root, move);
    expect(mask.getAttribute("style")).toContain("--background-mask-x: 25%");
    expect(mask.getAttribute("style")).toContain("--background-mask-y: 25%");

    fireEvent.pointerLeave(root);
    expect(mask.getAttribute("style")).toContain("--background-mask-x: 50%");
  });

  it("keeps the fixed spotlight centred", () => {
    const { container } = render(<Background mask="fixed-spotlight">Content</Background>);
    expect(layer(container, "mask")?.getAttribute("style")).toContain("--background-mask-x: 50%");
  });

  it("applies size, colour and opacity options to the dots, grid and lines layers", () => {
    const { container } = render(
      <Background
        dots={{ color: "primary", opacity: 0.5, radius: 2, size: 20 }}
        grid={{ height: 30, width: 40 }}
        lines={{ angle: 10, size: 12 }}
      >
        Content
      </Background>,
    );

    const dots = layer(container, "dots") as HTMLElement;
    expect(dots.style.getPropertyValue("--layer-size")).toBe("20px");
    expect(dots.style.getPropertyValue("--layer-radius")).toBe("2px");
    expect(dots.style.getPropertyValue("--layer-color")).toBe("var(--primary)");
    expect(dots.style.opacity).toBe("0.5");
    const grid = layer(container, "grid") as HTMLElement;
    expect(grid.style.getPropertyValue("--layer-width")).toBe("40px");
    expect(grid.style.getPropertyValue("--layer-height")).toBe("30px");
    expect((layer(container, "lines") as HTMLElement).style.getPropertyValue("--layer-angle")).toBe(
      "10deg",
    );
  });

  it.each([
    ["fine", "regular", 18, 36, 24, 14, 0.2, 0.14, 0.14],
    ["wide", "wide", 24, 72, 72, 18, 0.13, 0.07, 0.049],
  ] as const)(
    "matches %s dots and %s grid and line masters",
    (dots, composition, step, width, height, pitch, dotAlpha, gridAlpha, lineAlpha) => {
      const { container } = render(
        <Background dots={dots} grid={composition} lines={composition} />,
      );
      const d = (layer(container, "dots") as HTMLElement).style;
      const g = (layer(container, "grid") as HTMLElement).style;
      const l = (layer(container, "lines") as HTMLElement).style;
      expect(d.getPropertyValue("--layer-size")).toBe(`${step}px`);
      expect(d.getPropertyValue("--layer-radius")).toBe("2px");
      expect(g.getPropertyValue("--layer-width")).toBe(`${width}px`);
      expect(g.getPropertyValue("--layer-height")).toBe(`${height}px`);
      expect(l.getPropertyValue("--layer-size")).toBe(`${pitch}px`);
      expect(g.getPropertyValue("--layer-thickness")).toBe("2px");
      expect(l.getPropertyValue("--layer-thickness")).toBe("2px");
      expect([d, g, l].map((x) => Number(x.opacity))).toEqual([dotAlpha, gridAlpha, lineAlpha]);
    },
  );

  it("uses the master washes and preserves explicit gradient endpoints", () => {
    expect(customGradientImage({ type: "linear" })).toContain("36%, transparent)");
    expect(customGradientImage({ type: "radial" })).toContain("70% 100% at 25% 0%");
    expect(customGradientImage({ type: "layered-radial" })).toContain("75% 95% at 50% 20%");
    expect(customGradientImage({ angle: 90, from: "info", to: "success", type: "linear" })).toBe(
      "linear-gradient(90deg, var(--info), var(--success))",
    );
  });

  it("positions the mask window from options", () => {
    const { container } = render(
      <Background mask={{ radius: 80, x: 40, y: 20 }}>Content</Background>,
    );

    const mask = layer(container, "mask") as HTMLElement;
    expect(mask.style.getPropertyValue("--background-mask-x")).toBe("40%");
    expect(mask.style.getPropertyValue("--background-mask-y")).toBe("20%");
    expect(mask.style.getPropertyValue("--background-mask-radius")).toBe("80%");
  });

  it("puts a material on the surface itself instead of behind a fill layer", () => {
    const { container } = render(<Background surface="iridescent">Content</Background>);
    const root = container.querySelector('[data-slot="background"]');

    expect(root?.getAttribute("data-material")).toBe("iridescent");
    expect(layer(container, "fill")).toBeNull();
  });

  it("lets a border override keep the composition's artwork", () => {
    const options: BackgroundOptions = { borderEffect: "shine", composition: "studio-glass" };
    const { container } = render(<Background {...options} />);
    const root = container.querySelector('[data-slot="background"]');

    expect(root?.getAttribute("data-border-effect")).toBe("shine");
    expect(root?.getAttribute("data-effect")).toBe("mesh");
    expect(root?.hasAttribute("borderEffect")).toBe(false);
  });

  it("draws a composition and lets one prop override it", () => {
    const options: BackgroundOptions = { composition: "premium-beam", effect: "waves" };
    const { container } = render(<Background {...options}>Content</Background>);
    const root = container.querySelector('[data-slot="background"]');

    expect(root?.hasAttribute("composition")).toBe(false);
    expect(root?.getAttribute("data-effect")).toBe("waves");
    expect(root?.getAttribute("data-border-effect")).toBe("beam");
    expect(root?.getAttribute("data-material")).toBe("frosted");
    expect(root?.getAttribute("data-lighting")).toBe("edge");
  });

  it("paints non-edge light on its own hidden layer", () => {
    const { container } = render(<Background lighting="accent">Content</Background>);

    expect(layer(container, "lighting")?.getAttribute("data-lighting")).toBe("accent");
    expect(layer(container, "lighting")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("groups floating controls separately from the artwork", () => {
    expectTypeOf<BackgroundProps["foreground"]>().toEqualTypeOf<ForegroundOptions | undefined>();
    expectTypeOf<Extract<keyof BackgroundProps, keyof ForegroundOptions>>().toBeNever();
    expectTypeOf<Extract<keyof BackgroundOptions, "foreground">>().toBeNever();
  });

  it("tracks the mouse inside one background and clips the confetti there", () => {
    vi.stubGlobal("matchMedia", () => ({
      addEventListener: vi.fn(),
      matches: true,
      removeEventListener: vi.fn(),
    }));
    const move = vi.fn();
    render(
      <>
        <Background
          data-testid="first"
          foreground={{ celebration: { burst: 0 }, pointerCircle: true }}
          onPointerMove={move}
        />
        <Background data-testid="second" foreground={{ pointerCircle: true }} />
      </>,
    );
    const first = screen.getByTestId("first");
    const circle = first.querySelector<HTMLElement>('[data-slot="mouse-circle"]');
    const other = screen
      .getByTestId("second")
      .querySelector<HTMLElement>('[data-slot="mouse-circle"]');
    expect(first.hasAttribute("foreground")).toBe(false);
    expect(
      first.querySelector("canvas")?.parentElement?.classList.contains("overflow-hidden"),
    ).toBe(true);
    expect(circle).toBeTruthy();
    expect(other).toBeTruthy();
    if (!circle?.parentElement) throw new Error("Missing pointer layer");
    circle.parentElement.getBoundingClientRect = () => new DOMRect(80, 30, 200, 150);
    fireEvent.pointerMove(first, { clientX: 120, clientY: 45, pointerType: "mouse" });
    expect(move).toHaveBeenCalledOnce();
    expect(circle.style.transform).toContain("translate3d(40px, 15px,");
    expect(circle.style.opacity).toBe("1");
    expect(other?.style.transform).toBe("");
    fireEvent.pointerLeave(first);
    expect(circle.style.opacity).toBe("0");
  });

  it("adds no scroll controls unless asked", () => {
    const { container } = render(<Background>Content</Background>);
    expect(container.children).toHaveLength(1);
    expect(screen.queryByRole("button", { hidden: true })).toBeNull();
  });

  it("adds the scroll controls around the surface", () => {
    const { container } = render(
      <>
        <section id="one" />
        <section id="two" />
        <Background
          foreground={{ scrollButton: ["one", "two"], scrollProgress: true, scrollToTop: true }}
        >
          Content
        </Background>
      </>,
    );
    expect(container.querySelector('[data-slot="scroll-progress"]')).toBeTruthy();
    expect(screen.getByRole("button", { name: "Scroll to next section" })).toBeTruthy();
    // One control at a time: the next button turns into back to top instead of adding a second one.
    expect(container.querySelector('[data-slot="scroll-to-top"]')).toBeNull();
  });

  it("adds its own back to top when there is no next button", () => {
    const { container } = render(
      <Background foreground={{ scrollToTop: true }}>Content</Background>,
    );
    expect(container.querySelector('[data-slot="scroll-to-top"]')).toBeTruthy();
  });

  it("holds a revealing surface back until it is scrolled to, even when jumped past", () => {
    const box = document.createElement("div");
    box.style.overflowY = "auto";
    document.body.append(box);
    const scrollTo = fakeScrollBox(box);
    let position = 600;
    const original = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = () => new DOMRect(0, position, 300, 100);
    box.getBoundingClientRect = () => new DOMRect(0, 0, 300, 200);
    render(<Background scrollVariant="reveal">Content</Background>, { container: box });
    const root = box.querySelector<HTMLElement>('[data-slot="background"]');
    expect(root?.hasAttribute("data-reveal")).toBe(true);
    expect(root?.dataset.seen).toBe("false");

    position = -500;
    scrollTo(900);
    expect(root?.hasAttribute("data-seen")).toBe(false);

    position = 600;
    scrollTo(0);
    expect(root?.hasAttribute("data-seen")).toBe(false);
    HTMLElement.prototype.getBoundingClientRect = original;
    box.remove();
  });

  it("updates and disables combined motion through scrollVariant", () => {
    const { container, rerender } = render(<Background scrollVariant={["reveal", "parallax"]} />);
    expect(container.querySelector('[data-reveal="rise"] [data-parallax]')).toBeTruthy();
    rerender(<Background scrollVariant="sweep" />);
    expect(container.querySelector('[data-reveal="sweep"]')).toBeTruthy();
    expect(container.querySelector("[data-parallax]")).toBeNull();
    rerender(<Background scrollVariant={false} />);
    expect(container.querySelector("[data-reveal],[data-parallax]")).toBeNull();
  });

  it("feeds the scroll distance to parallax layers", () => {
    const box = document.createElement("div");
    box.style.overflowY = "auto";
    document.body.append(box);
    const scrollTo = fakeScrollBox(box);
    let position = 0;
    const original = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = () => new DOMRect(0, position, 300, 400);
    box.getBoundingClientRect = () => new DOMRect(0, 0, 300, 200);
    render(
      <Background effect="aurora" scrollVariant={["sweep", "parallax"]}>
        Content
      </Background>,
      { container: box },
    );
    const root = box.querySelector<HTMLElement>('[data-slot="background"]');
    expect(root?.dataset.reveal).toBe("sweep");
    expect(root?.querySelector("[data-parallax] [data-layer]")).toBeTruthy();

    position = -120;
    scrollTo(120);
    expect(root?.style.getPropertyValue("--scroll-top")).toBe("120");
    HTMLElement.prototype.getBoundingClientRect = original;
    box.remove();
  });
});
