// @vitest-environment jsdom

import { renderToStaticMarkup } from "react-dom/server";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import type { ForegroundOptions } from "../../effects/foreground";
import { ToastProvider } from "../../feedback/toast/ToastProvider";
import { useToast } from "../../feedback/toast/toast-context";
import { interfaceThemePresets } from "../../theme/variables";
import type { BackgroundOptions } from "../background";
import { PageState } from "../page-variants/PageState";
import { PageLayout, type PageLayoutProps } from "./PageLayout";
import type { PageMainProps } from "./PageMain";
import type { PageShellProps } from "./PageShell";

/** `embed` keeps `html` and `body` out of the test's container. */
const mount = ({ children = "Page", ...props }: Partial<PageLayoutProps> = {}) =>
  render(
    <PageLayout embed {...props}>
      {children}
    </PageLayout>,
    { wrapper: ToastProvider },
  );

function SaveButton() {
  const { showSuccess } = useToast();
  return (
    <button onClick={() => showSuccess("Changes saved")} type="button">
      Save
    </button>
  );
}

const effects = {
  background: "[data-page-background]",
  celebration: "canvas",
  navigator: "[data-slot=navigator]",
  pointer: "[data-slot=mouse-circle]",
  progress: "[data-slot=scroll-progress]",
  toTop: "[data-slot=scroll-to-top]",
};

describe("PageLayout", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({
      addEventListener: () => {},
      matches: false,
      removeEventListener: () => {},
    }));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("puts the page in the only main, where the skip link lands", () => {
    mount();

    const [main, ...others] = screen.getAllByRole("main");
    expect(others).toEqual([]);
    expect(main?.id).toBe("page-content");
    expect(main?.tabIndex).toBe(-1);
    expect(main?.textContent).toBe("Page");
    expect(screen.getByRole("link", { name: "Skip to content" }).getAttribute("href")).toBe(
      "#page-content",
    );
  });

  it("keeps a single skip target and heading around a route fallback", () => {
    mount({
      children: <PageState variant="loading" />,
      scrollVariant: ["reveal", "parallax"],
    });
    const main = screen.getByRole("main");
    expect(screen.getByRole("link").getAttribute("href")).toBe(`#${main.id}`);
    const state = screen.getByRole("region", { name: "Loading" });
    expect(
      main.querySelector(":scope > [data-page-motion] > [data-parallax] > [data-page-state=page]"),
    ).toBe(state);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Loading");
  });

  it("says the skip link in the page's language", () => {
    mount({ lang: "tr", skipLabel: "İçeriğe geç" });

    expect(screen.getByRole("link", { name: "İçeriğe geç" })).toBeTruthy();
  });

  it("draws the header and footer it is given, outside the main", () => {
    mount();
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    cleanup();

    mount({ footer: <footer>Bottom</footer>, header: <header>Top</header> });
    const main = screen.getByRole("main");
    expect(main.contains(screen.getByRole("banner"))).toBe(false);
    expect(main.contains(screen.getByRole("contentinfo"))).toBe(false);
  });

  it("does not render stray text after the page frame", () => {
    const { container } = mount({
      companion: <aside>Companion</aside>,
      footer: <footer>Bottom</footer>,
    });
    expect(container.textContent).not.toContain("`");
  });

  it("keeps a footer below the first screen, and adds no scroll without one", () => {
    mount({ footer: <footer>Bottom</footer> });
    expect(screen.getByRole("main").classList.contains("min-h-svh")).toBe(true);
    cleanup();

    mount();
    expect(screen.getByRole("main").classList.contains("min-h-svh")).toBe(false);
  });

  it("shows a notification once, until the visitor dismisses it", () => {
    mount({ children: <SaveButton /> });

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getAllByText("Changes saved")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Changes saved")).toBeNull();
  });

  it("draws no effect until one is asked for", () => {
    const { container } = mount({ companion: <aside>Companion</aside> });

    for (const [name, selector] of Object.entries(effects))
      expect(container.querySelector(selector), name).toBeNull();
    expect(screen.getByRole("complementary").textContent).toBe("Companion");
  });

  it("draws foreground controls and effects alongside the background and navigator", () => {
    const { container } = mount({
      background: { gradient: "primary" },
      foreground: {
        celebration: { burst: 0 },
        pointerCircle: true,
        scrollProgress: true,
        scrollToTop: true,
      },
      navigator: {
        items: [
          { id: "work", title: "Work" },
          { id: "contact", title: "Contact" },
        ],
        label: "On this page",
      },
    });

    for (const [name, selector] of Object.entries(effects))
      expect(container.querySelector(selector), name).not.toBeNull();
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeTruthy();
  });

  it("groups floating effects and controls under foreground", () => {
    expectTypeOf<PageLayoutProps["foreground"]>().toEqualTypeOf<ForegroundOptions | undefined>();
    expectTypeOf<Extract<keyof PageLayoutProps, keyof ForegroundOptions>>().toBeNever();
  });

  it("accepts only background options for fixed page artwork", () => {
    expectTypeOf<PageLayoutProps["background"]>().toEqualTypeOf<BackgroundOptions | undefined>();
    expectTypeOf<PageShellProps["background"]>().toEqualTypeOf<BackgroundOptions | undefined>();
    expectTypeOf<PageMainProps["background"]>().toEqualTypeOf<BackgroundOptions | undefined>();
    expectTypeOf<Extract<keyof PageLayoutProps, "surface" | "pointer">>().toBeNever();
  });

  it("paints the preset and finish on a single isolated backdrop", () => {
    const { container } = mount({
      background: { composition: "studio-glass", surface: "frosted" },
    });
    const [layer, ...others] = container.querySelectorAll(effects.background);
    expect(others).toHaveLength(0);
    expect(layer?.getAttribute("data-material")).toBe("frosted");
    expect(layer?.getAttribute("data-effect")).toBe("mesh");
    expect(layer?.parentElement?.classList.contains("isolate")).toBe(true);
  });

  it("offers the next section when the sections are named", () => {
    const { container } = mount({
      foreground: { scrollButton: ["work", "contact"], scrollToTop: true },
    });
    expect(container.querySelector(effects.toTop)).toBeNull();

    expect(screen.getByRole("button", { name: "Scroll to next section" })).toBeTruthy();
  });

  it("animates page sections independently and leaves the header alone", () => {
    const { container } = mount({
      children: [<section key="a">One</section>, <section key="b">Two</section>],
      header: <header>Home</header>,
      scrollVariant: ["staggered", "sweep"],
    });
    const second = screen.getByText("Two").parentElement;
    expect(second?.dataset.reveal).toBe("sweep");
    expect(second?.style.getPropertyValue("--stagger-index")).toBe("1");
    expect(container.querySelector("header")?.closest("[data-reveal]")).toBeNull();
  });

  it("renders the whole document, with its theme values and scripts", () => {
    const html = renderToStaticMarkup(
      <ToastProvider>
        <PageLayout
          attributes={{ "data-theme": "saas" }}
          bootScript="restore()"
          lang="tr"
          structuredData={{ name: "</script>" }}
        >
          Page
        </PageLayout>
      </ToastProvider>,
    );

    expect(html).toContain('<html data-theme="saas" data-mode="light" lang="tr">');
    expect(html).toContain(
      '<body class="bg-background text-foreground"><script>restore()</script>',
    );
    expect(html).toContain('"name":"\\u003c/script>"');
  });

  it("defaults the document language to English and draws the frame once", () => {
    const html = renderToStaticMarkup(
      <ToastProvider>
        <PageLayout
          background={{ surface: "glass" }}
          foreground={{ pointerCircle: true }}
          mode="dark"
        >
          Page
        </PageLayout>
      </ToastProvider>,
    );
    expect(html).toContain('lang="en"');
    expect(html).toContain('class="dark"');
    expect(html.match(/data-page-background=/g)).toHaveLength(1);
    expect(html.match(/data-slot="mouse-circle"/g)).toHaveLength(1);
    expect(html.match(/<main /g)).toHaveLength(1);
  });

  it("follows the host's colour mode when embedded without one", () => {
    const { container } = mount();

    expect(container.querySelector("[data-mode]")).toBeNull();
  });

  it("writes the whole theme on the document, so server and saved choices read the same way", () => {
    const html = renderToStaticMarkup(
      <ToastProvider>
        <PageLayout
          appearance={{ companion: "orange", font: "serif" }}
          attributes={{ "data-accent": "violet" }}
          brand="cyan"
          theme="ink"
        >
          Page
        </PageLayout>
      </ToastProvider>,
    );
    const root = html.slice(0, html.indexOf(">") + 1);

    for (const attribute of [
      'data-theme="ink"',
      'data-brand="cyan"',
      'data-font="serif"',
      'data-companion="orange"',
      'data-accent="violet"',
      'data-mode="light"',
      `data-radius="${interfaceThemePresets.ink.radius}"`,
      "--companion-accent:var(--clr-orange-600)",
    ])
      expect(root).toContain(attribute);
  });

  it("themes an embedded page from the same props", () => {
    const { container } = mount({ appearance: { font: "serif" }, mode: "dark", theme: "ink" });
    const frame = container.firstElementChild;

    expect(frame?.getAttribute("data-theme")).toBe("ink");
    expect(frame?.getAttribute("data-mode")).toBe("dark");
    expect(frame?.getAttribute("data-font")).toBe("serif");
    expect(frame?.getAttribute("data-spacing")).toBe(interfaceThemePresets.ink.spacing);
    expect(frame?.classList.contains("dark")).toBe(true);
  });
});
