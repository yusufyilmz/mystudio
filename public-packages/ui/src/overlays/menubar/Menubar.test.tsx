// @vitest-environment jsdom

import { useState } from "react";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MenuItem } from "../menu-item";
import {
  Menubar,
  MenubarContent,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarTrigger,
} from "./Menubar";

function Example({ onNewTab = () => {} }: { onNewTab?: () => void }) {
  const [toolbar, setToolbar] = useState(true);
  const [view, setView] = useState("comfortable");
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenuItem onSelect={onNewTab} shortcut="⌘T">
            New tab
          </MenuItem>
          <MenubarSub>
            <MenuItem kind="submenu">Share</MenuItem>
            <MenubarSubContent>
              <MenuItem>Copy link</MenuItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenuItem checked={toolbar} kind="checkbox" onCheckedChange={setToolbar}>
            Show toolbar
          </MenuItem>
          <MenuItem disabled>Export…</MenuItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarRadioGroup onValueChange={setView} value={view}>
            <MenuItem kind="radio" value="comfortable">
              Comfortable
            </MenuItem>
            <MenuItem kind="radio" value="compact">
              Compact
            </MenuItem>
          </MenubarRadioGroup>
          <MenuItem state="destructive">Reset layout</MenuItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

describe("Menubar", () => {
  afterEach(cleanup);

  it("uses the supplied router link inside one named navigation landmark", () => {
    render(
      <Menubar
        aria-label="Workspace"
        items={[{ href: "/projects", label: "Projects" }]}
        linkAs={(props: React.ComponentProps<"a">) => <a {...props} data-router="host" />}
      />,
    );

    expect(screen.getAllByRole("navigation")).toHaveLength(1);
    expect(
      screen.getByRole("navigation", { name: "Workspace" }).contains(screen.getByRole("list")),
    ).toBe(true);
    expect(screen.getByRole("link", { name: "Projects" }).dataset.router).toBe("host");
    expect(screen.queryByRole("menubar")).toBeNull();
  });

  it("marks the current item and calls onSelect for items without a link", () => {
    const onSelect = vi.fn();
    render(
      <Menubar
        aria-label="Portfolio sections"
        items={[
          { active: true, href: "/about", label: "About" },
          { label: "Skills", onSelect },
        ]}
      />,
    );

    expect(screen.getByRole("navigation", { name: "Portfolio sections" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "About" }).getAttribute("aria-current")).toBe("page");

    fireEvent.click(screen.getByRole("button", { name: "Skills" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("draws the tabs layout as links with an icon and both label lengths", () => {
    render(
      <Menubar
        aria-label="Account views"
        items={[
          {
            active: true,
            href: "/purchases",
            icon: <svg data-testid="purchases-icon" />,
            label: "My purchases",
            shortLabel: "Purchases",
          },
          { href: "/settings", label: "Settings" },
        ]}
        layout="tabs"
      />,
    );

    const list = screen.getByRole("list");
    expect(list.getAttribute("data-layout")).toBe("tabs");
    expect(list.classList).toContain("navigation-menu-background");

    const current = screen.getByRole("link", { current: "page" });
    expect(current.contains(screen.getByTestId("purchases-icon"))).toBe(true);
    // Only one label is displayed at a time, so the hidden one stays out of the accessible name.
    expect(screen.getByText("Purchases").classList).toContain("@4xl:hidden");
    expect(screen.getByText("My purchases").classList).toContain("hidden");
    expect(screen.getByRole("link", { name: "Settings" }).hasAttribute("aria-current")).toBe(false);
  });

  it.each([
    [2, "grid-cols-2"],
    [3, "grid-cols-3"],
    [4, "grid-cols-2"],
    [6, "grid-cols-3"],
  ])("fills the narrow tab rows evenly with %i items", (count, columns) => {
    render(
      <Menubar
        aria-label="Views"
        items={Array.from({ length: count }, (_, index) => ({
          href: `/${index}`,
          label: `View ${index}`,
        }))}
        layout="tabs"
      />,
    );

    expect(screen.getByRole("list").classList).toContain(columns);
  });

  it("uses the full label and a transparent list in a header", () => {
    render(
      <Menubar
        aria-label="Views"
        items={[{ href: "/", label: "My purchases", shortLabel: "Purchases" }]}
      />,
    );

    expect(screen.getByRole("link", { name: "My purchases" })).toBeTruthy();
    expect(screen.queryByText("Purchases")).toBeNull();
    expect(screen.getByRole("list").classList).not.toContain("navigation-menu-background");
  });

  it.each(["horizontal", "tabs", "vertical"] as const)(
    "toggles the background independently of the %s items",
    (layout) => {
      const props = {
        "aria-label": "Views",
        items: [{ active: true, href: "/", label: "Overview" }, { label: "Settings" }],
        layout,
      };
      const { rerender } = render(<Menubar {...props} withBackground />);
      const current = screen.getByRole("link", { current: "page" });
      expect(screen.getByRole("list").classList).toContain("gap-sm");
      const other = screen.getByRole("button");
      expect(current.dataset.borderAccent).toBe("bottom");
      expect(other.dataset.borderAccent).toBe("none");
      expect(other.querySelector('[data-layer="border-accent"]')).toBeNull();
      for (const item of [current, other]) {
        expect(item.dataset.hoverEffect).toBe("glow");
        expect(item.classList).toContain("tracking-wide");
      }
      const itemClass = current.className;
      expect(screen.getByRole("list").classList).toContain("navigation-menu-background");
      rerender(<Menubar {...props} withBackground={false} />);
      expect(screen.getByRole("list").classList).not.toContain("navigation-menu-background");
      expect(current.className).toBe(itemClass);
      expect(screen.getByRole("button").classList).toContain("navigation-menu-item");
    },
  );

  it("renders a navigation list without command menu roles", () => {
    render(
      <Menubar aria-label="Sections" nav withBackground>
        <li>
          <a href="/overview">Overview</a>
        </li>
      </Menubar>,
    );

    const list = screen.getByRole("list", { name: "Sections" });
    expect(list.tagName).toBe("UL");
    expect(list.classList).toContain("navigation-menu-background");
    expect(screen.queryByRole("menubar")).toBeNull();
    expect(screen.getByRole("link").getAttribute("href")).toBe("/overview");
  });

  it("opens a menu from its trigger on click", () => {
    render(<Example />);
    const file = screen.getByRole("menuitem", { name: "File" });
    fireEvent.pointerDown(file, { button: 0, ctrlKey: false, pointerType: "mouse" });
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: /New tab/ })).toBeTruthy();
  });

  it("moves between menus with the arrow keys", () => {
    render(<Example />);
    const file = screen.getByRole("menuitem", { name: "File" });
    file.focus();
    fireEvent.keyDown(file, { key: "ArrowDown" });
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowRight" });
    expect(screen.getByRole("menuitem", { name: "View" }).getAttribute("data-state")).toBe("open");
  });

  it("selects an item with the keyboard and closes the menu", () => {
    const onNewTab = vi.fn();
    render(<Example onNewTab={onNewTab} />);
    const file = screen.getByRole("menuitem", { name: "File" });
    file.focus();
    fireEvent.keyDown(file, { key: "ArrowDown" });
    fireEvent.keyDown(screen.getByRole("menuitem", { name: /New tab/ }), { key: "Enter" });
    expect(onNewTab).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("toggles a checkbox item and selects a radio item", () => {
    render(<Example />);
    const file = screen.getByRole("menuitem", { name: "File" });
    file.focus();
    fireEvent.keyDown(file, { key: "ArrowDown" });
    const checkbox = screen.getByRole("menuitemcheckbox", { name: "Show toolbar" });
    expect(checkbox.getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(checkbox, { key: "Enter" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("marks destructive items with their variant", () => {
    render(<Example />);
    const view = screen.getByRole("menuitem", { name: "View" });
    view.focus();
    fireEvent.keyDown(view, { key: "ArrowDown" });
    expect(
      screen.getByRole("menuitem", { name: "Reset layout" }).getAttribute("data-variant"),
    ).toBe("destructive");
  });
});
