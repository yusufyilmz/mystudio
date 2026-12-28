// @vitest-environment jsdom
import type { ComponentProps } from "react";

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "../locale";
import { PageHeader } from "./index";

const labels = { label: "Ana gezinme", mobile: { label: "Menüyü aç" } };

function RouterLink({ children, ...props }: ComponentProps<"a">) {
  return (
    <a data-router="" {...props}>
      {children}
    </a>
  );
}

describe("PageHeader", () => {
  afterEach(cleanup);

  it("keeps the compact member profile or guest sign-in link at the end", () => {
    const { rerender } = render(
      <PageHeader
        brand="Market"
        profileMenu={{ initials: "AR", name: "Alex Rivera" }}
        signedIn={false}
        signIn={{ href: "/login", label: "Log in", linkAs: RouterLink }}
        theme
      />,
    );
    const link = screen.getByRole("link", { name: "Log in" });
    expect(link.getAttribute("href")).toBe("/login");
    expect(link.dataset.router).toBe("");
    expect(
      screen.getByRole("button", { name: "Appearance controls" }).compareDocumentPosition(link) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    rerender(
      <PageHeader
        brand="Market"
        profileMenu={{ initials: "AR", name: "Alex Rivera" }}
        signedIn
        signIn={{ href: "/login", label: "Log in", linkAs: RouterLink }}
        theme
      />,
    );
    expect(screen.queryByRole("link", { name: "Log in" })).toBeNull();
    const profile = screen.getByRole("button", { name: /Profile menu/ });
    expect(profile.textContent).toContain("Alex Rivera");
    expect(profile.dataset.layout).toBe("compact");
    expect(
      screen.getByRole("button", { name: "Appearance controls" }).compareDocumentPosition(profile) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("only shows a supplied menu when signed in and never falls back to sign-in for members", () => {
    const menu = <button type="button">My account</button>;
    const { rerender } = render(
      <PageHeader brand="Market" profileMenu={menu} signedIn={false} theme />,
    );
    expect(screen.queryByText("My account")).toBeNull();
    rerender(<PageHeader brand="Market" profileMenu={menu} signedIn theme />);
    expect(screen.getByText("My account")).toBeTruthy();
    rerender(
      <PageHeader brand="Market" signedIn signIn={{ href: "/login", label: "Log in" }} theme />,
    );
    expect(screen.queryByText("Log in")).toBeNull();
    expect(screen.getByRole("banner").querySelector('[data-slot="separator"]')).toBeNull();
  });

  it("renders direct destinations as links in a transparent navigation menu", () => {
    render(
      <PageHeader
        brand="Market"
        navigation={{ ...labels, items: [{ current: true, href: "/all", label: "All" }] }}
      />,
    );
    const nav = screen.getByRole("navigation", { name: labels.label });
    expect(nav.dataset.slot).toBe("navigation-menu");
    expect(within(nav).getByRole("list").classList).not.toContain("navigation-menu-background");
    const link = within(nav).getByRole("link", { current: "page" });
    expect(link.getAttribute("href")).toBe("/all");
    expect(link.hasAttribute("aria-expanded")).toBe(false);
  });

  it("opens only grouped destinations as panels and shares them with the drawer", () => {
    render(
      <PageHeader
        brand="Market"
        navigation={{
          ...labels,
          items: [
            { href: "/all", label: "All" },
            {
              label: "Categories",
              links: [{ current: true, href: "/watches", label: "Watches", linkAs: RouterLink }],
            },
            { label: "Empty", links: [] },
            { href: "/sell", label: "Sell" },
          ],
        }}
      />,
    );
    expect(screen.queryByText("Empty")).toBeNull();
    const trigger = screen.getByRole("button", { name: "Categories" });
    expect(trigger.dataset.active).toBe("true");
    fireEvent.click(trigger);
    const destination = screen.getByRole("link", { current: "page", name: "Watches" });
    expect(destination.hasAttribute("data-router")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: labels.mobile.label }));
    const drawer = within(screen.getByRole("dialog"));
    expect(drawer.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "All",
      "Watches",
      "Sell",
    ]);
    expect(drawer.getByRole("link", { current: "page" }).getAttribute("href")).toBe("/watches");
  });

  it("uses a supplied panel on desktop and keeps its destinations in the drawer", () => {
    render(
      <PageHeader
        brand="Market"
        navigation={{
          ...labels,
          items: [
            {
              label: "Explore",
              links: [{ current: true, href: "/templates", label: "Templates" }],
              panel: <a href="/templates">Browse the template library</a>,
            },
          ],
        }}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Explore" });
    expect(trigger.dataset.active).toBe("true");
    fireEvent.click(trigger);
    expect(screen.getByRole("link", { name: "Browse the template library" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Templates" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: labels.mobile.label }));
    const drawer = within(screen.getByRole("dialog"));
    expect(drawer.getByRole("link", { current: "page" }).textContent).toBe("Templates");
    expect(drawer.queryByText("Browse the template library")).toBeNull();
  });

  it("offers the same search control without dropping the page links", () => {
    render(
      <PageHeader
        brand="Market"
        navigation={{ ...labels, items: [{ href: "/all", label: "All" }] }}
        onSearch={vi.fn()}
      />,
    );
    expect(screen.getByRole("link", { name: "All" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(document.activeElement).toBe(screen.getByRole("searchbox", { name: "Search" }));
  });

  it("initializes the native search form from the latest query each time it opens", async () => {
    const searchForm = { action: "/catalog", maxLength: 120 };
    const messages = { ui: { headerSearch: { field: "Search the catalog", search: "Find" } } };
    const header = (query: string) => (
      <LocaleProvider messages={messages}>
        <PageHeader brand="Market" searchForm={{ ...searchForm, defaultValue: query }} />
      </LocaleProvider>
    );
    const { rerender } = render(header("clock"));
    const trigger = screen.getByRole("button", { name: "Find" });
    fireEvent.click(trigger);
    const search = within(screen.getByRole("dialog", { name: "Find" }));
    const input = search.getByRole<HTMLInputElement>("searchbox", { name: "Search the catalog" });
    expect(input.value).toBe("clock");
    expect(input.maxLength).toBe(120);
    expect(input.form?.getAttribute("method")).toBe("get");
    expect(input.form?.getAttribute("action")).toBe("/catalog");
    expect(search.getByRole("button", { name: "Find" }).getAttribute("type")).toBe("submit");
    fireEvent.change(input, { target: { value: "draft" } });
    fireEvent.keyDown(input, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(trigger));

    rerender(header("lamp"));
    fireEvent.click(trigger);
    const reopened = screen.getByRole<HTMLInputElement>("searchbox", {
      name: "Search the catalog",
    });
    expect(new FormData(reopened.form ?? undefined).get("q")).toBe("lamp");
  });

  it.each(["left", "center", "right"] as const)(
    "places the %s menu divider next to the correct group with or without search",
    (navigationPosition) => {
      const props = {
        actions: "Sign in",
        brand: "Market",
        navigation: {
          ...labels,
          items: [{ href: "/all", label: "All" }],
          position: navigationPosition,
        },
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
        brand="Market"
        navigation={{ ...labels, items: [{ href: "/all", label: "All" }], position: "right" }}
      />,
    );
    expect(screen.getByRole("banner").querySelector('[data-slot="separator"]')).toBeNull();
  });

  it("shows only the host's brand", () => {
    render(<PageHeader brand={<a href="/tr">Market</a>} />);
    const banner = screen.getByRole("banner");
    expect(within(banner).getByRole("link", { name: "Market" })).toBeTruthy();
    expect(banner.textContent).not.toMatch(/studio/i);
    expect(banner.querySelector('[data-slot="brand"]')).toBeNull();
  });

  it("leaves out the menu button when there is nothing to open", () => {
    render(<PageHeader brand="Market" />);
    expect(screen.queryByRole("button", { name: "Menüyü aç" })).toBeNull();
  });

  it("marks the links the host calls current and follows its updates", () => {
    const links = (current: string) =>
      ["watches", "radios"].map((id) => ({
        current: id === current,
        href: `/auctions?category=${id}`,
        label: id,
      }));
    const { rerender } = render(
      <PageHeader brand="Market" navigation={{ ...labels, items: links("watches") }} />,
    );
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("watches");
    rerender(<PageHeader brand="Market" navigation={{ ...labels, items: links("radios") }} />);
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("radios");
  });

  it("does not guess a current link when the host says none is", () => {
    const href = window.location.pathname;
    render(
      <PageHeader
        brand="Market"
        navigation={{ ...labels, items: [{ current: false, href, label: "All" }] }}
      />,
    );
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
  });

  it("keeps the path selected when the action targets a missing section", () => {
    render(
      <PageHeader
        brand="Market"
        navigation={{
          ...labels,
          action: { href: "#sell", label: "Sell" },
          items: [{ href: window.location.pathname, label: "Browse" }],
        }}
      />,
    );
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("Browse");
  });

  it("finds the current link from the path when the host leaves it out", () => {
    const href = window.location.pathname;
    render(
      <PageHeader brand="Market" navigation={{ ...labels, items: [{ href, label: "All" }] }} />,
    );
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("All");
  });

  it("opens labelled groups with the host's link component and closes after a choice", () => {
    render(
      <PageHeader
        brand="Market"
        navigation={{
          ...labels,
          items: [{ href: "#watches", label: "Saat", linkAs: RouterLink }],
          mobile: {
            ...labels.mobile,
            closeLabel: "Menüyü kapat",
            groups: [
              { links: [{ href: "#all", label: "Tümü" }] },
              {
                label: "Kategoriler",
                links: [{ href: "#watches", label: "Kol saatleri", linkAs: RouterLink }],
              },
            ],
          },
        }}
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

  it("places a routed action last in the menu and lets the host set the width and bar", () => {
    const { container } = render(
      <PageHeader
        barClassName="bg-card"
        brand="Market"
        className="max-w-[86rem]"
        navigation={{
          ...labels,
          action: { href: "/sell", label: "Sell", linkAs: RouterLink },
          items: [{ href: "#all", label: "All" }],
        }}
      />,
    );
    const action = screen.getByRole("link", { name: "Sell" });
    expect(action.dataset.variant).toBe("ghost");
    expect(action.dataset.router).toBe("");
    const menu = within(screen.getByRole("navigation"));
    expect(menu.getAllByRole("link").at(-1)).toBe(action);
    expect(action.querySelector("svg")).toBeTruthy();
    expect(screen.getByRole("link", { name: "All" }).hasAttribute("data-router")).toBe(false);
    const { classList } = container.firstElementChild as HTMLElement;
    expect(classList.contains("max-w-[86rem]")).toBe(true);
    expect(classList.contains("max-w-[1248px]")).toBe(false);
    expect(screen.getByRole("banner").classList.contains("bg-card")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: labels.mobile.label }));
    const drawer = within(screen.getByRole("dialog"));
    expect(drawer.getByRole("link", { name: "Sell" }).dataset.router).toBe("");
  });
});
