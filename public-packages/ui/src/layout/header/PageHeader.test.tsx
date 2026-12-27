// @vitest-environment jsdom
import type { ComponentProps } from "react";

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PageHeader } from "./index";

const labels = { menuLabel: "Menüyü aç", navigationLabel: "Ana gezinme" };

function RouterLink({ children, ...props }: ComponentProps<"a">) {
  return (
    <a data-router="" {...props}>
      {children}
    </a>
  );
}

describe("PageHeader", () => {
  afterEach(cleanup);

  it("offers the same search control without dropping the page links", () => {
    render(
      <PageHeader
        {...labels}
        brand="Market"
        links={[{ href: "/all", label: "All" }]}
        onSearch={vi.fn()}
      />,
    );
    expect(screen.getByRole("link", { name: "All" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "Search" }));
  });

  it.each(["left", "center", "right"] as const)(
    "places the %s menu divider next to the correct group with or without search",
    (navigationPosition) => {
      const props = {
        ...labels,
        actions: "Sign in",
        brand: "Market",
        links: [{ href: "/all", label: "All" }],
        navigationPosition,
      };
      const { rerender } = render(<PageHeader {...props} />);
      for (const onSearch of [undefined, vi.fn()]) {
        rerender(<PageHeader {...props} onSearch={onSearch} />);
        const menu = screen.getByRole("navigation").closest('[data-slot="header-navigation"]');
        if (!menu) throw new Error("Missing inline navigation");
        const rule = menu.querySelector('[data-slot="separator"]');
        if (navigationPosition === "center") {
          expect(rule).toBeNull();
        } else {
          expect(rule?.getAttribute("aria-hidden")).toBe("true");
          expect(rule).toBe(
            navigationPosition === "left" ? menu.firstElementChild : menu.lastElementChild,
          );
        }
      }
    },
  );

  it("leaves out the right divider without neighboring controls", () => {
    render(
      <PageHeader
        {...labels}
        brand="Market"
        links={[{ href: "/all", label: "All" }]}
        navigationPosition="right"
      />,
    );
    expect(screen.getByRole("banner").querySelector('[data-slot="separator"]')).toBeNull();
  });

  it("shows only the host's brand", () => {
    render(<PageHeader {...labels} brand={<a href="/tr">Market</a>} />);
    const banner = screen.getByRole("banner");
    expect(within(banner).getByRole("link", { name: "Market" })).toBeTruthy();
    expect(banner.textContent).not.toMatch(/studio/i);
    expect(banner.querySelector('[data-slot="brand"]')).toBeNull();
  });

  it("leaves out the menu button when there is nothing to open", () => {
    render(<PageHeader {...labels} brand="Market" />);
    expect(screen.queryByRole("button", { name: "Menüyü aç" })).toBeNull();
  });

  it("marks the links the host calls current and follows its updates", () => {
    const links = (current: string) =>
      ["watches", "radios"].map((id) => ({
        current: id === current,
        href: `/auctions?category=${id}`,
        label: id,
      }));
    const { rerender } = render(<PageHeader {...labels} brand="Market" links={links("watches")} />);
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("watches");
    rerender(<PageHeader {...labels} brand="Market" links={links("radios")} />);
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("radios");
  });

  it("does not guess a current link when the host says none is", () => {
    const href = window.location.pathname;
    render(
      <PageHeader {...labels} brand="Market" links={[{ current: false, href, label: "All" }]} />,
    );
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
  });

  it("finds the current link from the path when the host leaves it out", () => {
    const href = window.location.pathname;
    render(<PageHeader {...labels} brand="Market" links={[{ href, label: "All" }]} />);
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("All");
  });

  it("opens labelled groups with the host's link component and closes after a choice", () => {
    render(
      <PageHeader
        {...labels}
        brand="Market"
        closeLabel="Menüyü kapat"
        linkAs={RouterLink}
        links={[{ href: "#watches", label: "Saat" }]}
        menuGroups={[
          { links: [{ href: "#all", label: "Tümü" }] },
          { label: "Kategoriler", links: [{ href: "#watches", label: "Kol saatleri" }] },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "Saat" }).hasAttribute("data-router")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Menüyü aç" }));
    const panel = screen.getByRole("dialog", { name: "Ana gezinme" });
    expect(panel.getAttribute("data-direction")).toBe("left");
    const menu = within(panel);
    expect(menu.getByRole("button", { name: "Menüyü kapat" })).toBeTruthy();
    expect(menu.getByText("Kategoriler")).toBeTruthy();
    const link = within(menu.getByRole("navigation", { name: "Kategoriler" })).getByRole("link");
    expect(link.textContent).toBe("Kol saatleri");
    expect(link.hasAttribute("data-router")).toBe(true);
    fireEvent.click(link);
    // The drawer remains mounted through its exit animation in the browser.
    expect(panel.dataset.state).toBe("closed");
  });

  it("places host content after the links and lets the host set the width and bar", () => {
    const { container } = render(
      <PageHeader
        {...labels}
        barClassName="bg-card"
        brand="Market"
        className="max-w-[86rem]"
        links={[{ href: "#all", label: "All" }]}
        navigationEnd={<a href="/sell">Sell</a>}
      />,
    );
    expect(screen.getByRole("link", { name: "Sell" })).toBeTruthy();
    const { classList } = container.firstElementChild as HTMLElement;
    expect(classList.contains("max-w-[86rem]")).toBe(true);
    expect(classList.contains("max-w-[1248px]")).toBe(false);
    expect(screen.getByRole("banner").classList.contains("bg-card")).toBe(true);
  });
});
