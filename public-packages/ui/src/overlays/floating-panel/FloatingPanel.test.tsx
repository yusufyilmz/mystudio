// @vitest-environment jsdom
import { useState } from "react";

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "../../actions/button";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { MenuItem } from "../menu-item";
import {
  FloatingPanel,
  FloatingPanelRadioGroup,
  FloatingPanelSeparator,
  FloatingPanelSub,
  FloatingPanelSubContent,
} from "./FloatingPanel";

describe("FloatingPanel", () => {
  afterEach(cleanup);
  it.each([
    ["dropdown-menu-content", "menu", "start", "bottom"],
    ["hover-card-content", "hover", "center", "top"],
    ["popover-content", "popover", "center", "bottom"],
  ] as const)("keeps %s themed and positioned outside its parent", (slot, mode, align, side) => {
    const { container } = render(
      <ThemeScopeProvider brand="violet" mode="dark">
        <FloatingPanel
          className="p-0 shadow-none"
          defaultOpen
          mode={mode}
          trigger={<button type="button">Show</button>}
        >
          Panel body
        </FloatingPanel>
      </ThemeScopeProvider>,
    );

    const panel = screen.getByText("Panel body");
    expect(container.contains(panel)).toBe(false);
    expect(panel.dataset).toMatchObject({ align, brand: "violet", mode: "dark", side, slot });
    expect([...panel.classList]).toEqual(
      expect.arrayContaining(["bg-popover", "motion-anchored", "p-0", "shadow-none"]),
    );
    expect(panel.className).not.toMatch(/\b(p-xs|p-md|shadow-lg)\b/);
  });
});

function MenuExample({ onArchive = () => {} }: { onArchive?: () => void }) {
  return (
    <FloatingPanel
      label="Document"
      mode="menu"
      trigger={
        <Button aria-label="Document actions" size="icon-lg" variant="neutral">
          <span aria-hidden>…</span>
        </Button>
      }
    >
      <MenuItem onSelect={() => {}} shortcut="⌘D">
        Duplicate
      </MenuItem>
      <MenuItem onSelect={onArchive}>Archive</MenuItem>
      <FloatingPanelSeparator />
      <MenuItem disabled onSelect={() => {}} state="destructive">
        Delete
      </MenuItem>
    </FloatingPanel>
  );
}

/** Radix opens menus on pointer down, not click. */
function openMenu(trigger: HTMLElement) {
  fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: "mouse" });
}

describe("FloatingPanel menu", () => {
  afterEach(cleanup);
  it("keeps checkboxes open on request and marks only the selected radio with a trailing check", () => {
    const onCheckedChange = vi.fn();
    render(
      <FloatingPanel defaultOpen mode="menu" trigger={<button type="button">View</button>}>
        <MenuItem
          checked={false}
          kind="checkbox"
          onCheckedChange={onCheckedChange}
          onSelect={(event) => event.preventDefault()}
        >
          Title
        </MenuItem>
        <FloatingPanelRadioGroup value="light">
          <MenuItem indicator="trailing-check" kind="radio" value="light">
            Light
          </MenuItem>
          <MenuItem indicator="trailing-check" kind="radio" value="dark">
            Dark
          </MenuItem>
        </FloatingPanelRadioGroup>
      </FloatingPanel>,
    );
    fireEvent.click(screen.getByRole("menuitemcheckbox"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    const light = screen.getByRole("menuitemradio", { name: "Light" });
    const dark = screen.getByRole("menuitemradio", { name: "Dark" });
    expect(light.lastElementChild?.querySelector("svg")).toBeTruthy();
    expect(dark.querySelector("svg")).toBeNull();
  });

  it("uses the router link as the menu item, without nesting an extra button", () => {
    const select = vi.fn();
    render(
      <FloatingPanel defaultOpen mode="menu" trigger={<button type="button">Open</button>}>
        <MenuItem href="#settings" linkAs="a" onSelect={select}>
          Settings
        </MenuItem>
        <MenuItem href="#archive" onSelect={select} state="disabled">
          Archive
        </MenuItem>
      </FloatingPanel>,
    );
    const disabled = screen.getByRole("menuitem", { name: "Archive" });
    expect(disabled.hasAttribute("href")).toBe(false);
    fireEvent.click(disabled);
    expect(select).not.toHaveBeenCalled();
    const item = screen.getByRole("menuitem", { name: "Settings" });
    expect(item.getAttribute("href")).toBe("#settings");
    expect(item.querySelector("button")).toBeNull();
    fireEvent.click(item);
    expect(select).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("keeps the menu open when selection is prevented and forwards rounded presentation", () => {
    render(
      <FloatingPanel
        defaultOpen
        itemPresentation="rounded"
        mode="menu"
        trigger={<button type="button">Open</button>}
      >
        <MenuItem onSelect={(event) => event.preventDefault()}>Pin</MenuItem>
      </FloatingPanel>,
    );
    const item = screen.getByRole("menuitem", { name: "Pin" });
    expect(item.classList).toContain("rounded-xl");
    fireEvent.click(item);
    expect(screen.getByRole("menu")).toBeTruthy();
  });

  it("uses the Figma menu surface: 6px panel, 32px rows and muted highlight", async () => {
    render(<MenuExample />);
    openMenu(screen.getByRole("button", { name: "Document actions" }));
    const menu = await screen.findByRole("menu");
    expect(menu.className).toContain("rounded-md");
    const item = screen.getByRole("menuitem", { name: "Archive" });
    expect(item.className).toContain("min-h-8");
    expect(item.className).toContain("data-highlighted:bg-muted");
    expect(item.className).toContain("text-foreground");
  });

  it("opens from the trigger and lists its items", async () => {
    render(<MenuExample />);
    const trigger = screen.getByRole("button", { name: "Document actions" });
    openMenu(trigger);
    expect(await screen.findByRole("menu")).toBeTruthy();
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "Duplicate⌘D",
      "Archive",
      "Delete",
    ]);
  });

  it("opens with the keyboard and moves between items with the arrow keys", async () => {
    render(<MenuExample />);
    const trigger = screen.getByRole("button", { name: "Document actions" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const items = await screen.findAllByRole("menuitem");
    const duplicate = items[0] as HTMLElement;
    const archive = items[1] as HTMLElement;
    await waitFor(() => expect(document.activeElement).toBe(duplicate));
    fireEvent.keyDown(duplicate, { key: "ArrowDown" });
    await waitFor(() => expect(document.activeElement).toBe(archive));
  });

  it("runs the chosen item and closes the menu", async () => {
    const onArchive = vi.fn();
    render(<MenuExample onArchive={onArchive} />);
    openMenu(screen.getByRole("button", { name: "Document actions" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Archive" }));
    expect(onArchive).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("does not run a disabled item", async () => {
    const onArchive = vi.fn();
    render(<MenuExample onArchive={onArchive} />);
    openMenu(screen.getByRole("button", { name: "Document actions" }));
    const deleteItem = await screen.findByRole("menuitem", { name: "Delete" });
    expect(deleteItem.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(deleteItem);
    expect(onArchive).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeTruthy();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<MenuExample />);
    const trigger = screen.getByRole("button", { name: "Document actions" });
    trigger.focus();
    openMenu(trigger);
    const menu = await screen.findByRole("menu");
    fireEvent.keyDown(menu, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
});

function HoverExample({ width }: { width?: "default" | "wide" }) {
  return (
    <FloatingPanel
      closeDelay={0}
      mode="hover"
      openDelay={0}
      trigger={<button type="button">Mina Chen</button>}
      width={width}
    >
      Designer and maintainer of the library.
    </FloatingPanel>
  );
}

describe("FloatingPanel hover", () => {
  afterEach(cleanup);
  it("opens when the trigger is hovered and shows the preview", async () => {
    render(<HoverExample />);
    expect(screen.queryByText("Designer and maintainer of the library.")).toBeNull();
    fireEvent.pointerEnter(screen.getByRole("button", { name: "Mina Chen" }));
    expect(await screen.findByText("Designer and maintainer of the library.")).toBeTruthy();
  });

  it("opens on keyboard focus and closes on Escape", async () => {
    render(<HoverExample />);
    const trigger = screen.getByRole("button", { name: "Mina Chen" });
    trigger.focus();
    expect(await screen.findByText("Designer and maintainer of the library.")).toBeTruthy();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByText("Designer and maintainer of the library.")).toBeNull(),
    );
  });

  it("marks the wide width and defaults to the standard width", async () => {
    const { unmount } = render(<HoverExample width="wide" />);
    fireEvent.pointerEnter(screen.getByRole("button", { name: "Mina Chen" }));
    const content = await screen.findByText("Designer and maintainer of the library.");
    expect(content.closest("[data-slot='hover-card-content']")?.getAttribute("data-width")).toBe(
      "wide",
    );
    unmount();
    render(<HoverExample />);
    fireEvent.pointerEnter(screen.getByRole("button", { name: "Mina Chen" }));
    const standard = await screen.findByText("Designer and maintainer of the library.");
    expect(standard.closest("[data-slot='hover-card-content']")?.getAttribute("data-width")).toBe(
      "default",
    );
  });
});

function PopoverExample({ className }: { className?: string }) {
  return (
    <FloatingPanel
      className={className}
      description="Choose how content appears in your workspace."
      mode="popover"
      title="Reading view"
      trigger={<Button variant="outline">View options</Button>}
    >
      <Button size="sm" variant="ghost">
        Compact
      </Button>
    </FloatingPanel>
  );
}

describe("FloatingPanel popover", () => {
  afterEach(cleanup);
  it("names a search panel without rendering a visible title", async () => {
    render(
      <FloatingPanel
        aria-label="Search auctions"
        collisionPadding={12}
        defaultOpen
        mode="popover"
        trigger={<button type="button">Search</button>}
      >
        <input aria-label="Keywords" />
      </FloatingPanel>,
    );
    expect(await screen.findByRole("dialog", { name: "Search auctions" })).toBeTruthy();
  });

  it("uses density spacing and lets callers remove spacing and elevation", () => {
    const { rerender } = render(<PopoverExample />);
    fireEvent.click(screen.getByRole("button", { name: "View options" }));
    const panel = screen.getByRole("dialog", { name: "Reading view" });
    expect(panel.classList.contains("gap-sm")).toBe(true);
    expect(panel.classList.contains("p-md")).toBe(true);
    expect(panel.classList.contains("shadow-lg")).toBe(true);

    rerender(<PopoverExample className="gap-0 p-0 shadow-none" />);
    expect(panel.classList.contains("gap-sm")).toBe(false);
    expect(panel.classList.contains("p-md")).toBe(false);
    expect(panel.classList.contains("shadow-lg")).toBe(false);
    expect(panel.classList.contains("gap-0")).toBe(true);
    expect(panel.classList.contains("p-0")).toBe(true);
    expect(panel.classList.contains("shadow-none")).toBe(true);
  });

  it("opens from its trigger and shows the panel content", async () => {
    render(<PopoverExample />);
    const trigger = screen.getByRole("button", { name: "View options" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(await screen.findByText("Reading view")).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
  });

  it("moves focus into the panel", async () => {
    render(<PopoverExample />);
    fireEvent.click(screen.getByRole("button", { name: "View options" }));
    const compact = await screen.findByRole("button", { name: "Compact" });
    await waitFor(() =>
      expect(compact.closest("[role='dialog']")?.contains(document.activeElement)).toBe(true),
    );
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    render(<PopoverExample />);
    const trigger = screen.getByRole("button", { name: "View options" });
    trigger.focus();
    fireEvent.click(trigger);
    const panel = await screen.findByText("Reading view");
    fireEvent.keyDown(panel, { key: "Escape" });
    await waitFor(() => expect(screen.queryByText("Reading view")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("closes on a pointer press outside the panel", async () => {
    render(<PopoverExample />);
    fireEvent.click(screen.getByRole("button", { name: "View options" }));
    await screen.findByText("Reading view");
    fireEvent.pointerDown(document.body);
    fireEvent.click(document.body);
    await waitFor(() => expect(screen.queryByText("Reading view")).toBeNull());
  });
});

function ContextExample({ onRename = () => {} }: { onRename?: () => void }) {
  const [grid, setGrid] = useState(true);
  const [view, setView] = useState("comfortable");
  return (
    <FloatingPanel mode="context" trigger={<button type="button">Document canvas</button>}>
      <MenuItem onSelect={onRename} shortcut="⌘R">
        Rename
      </MenuItem>
      <FloatingPanelSub>
        <MenuItem kind="submenu">Move to</MenuItem>
        <FloatingPanelSubContent>
          <MenuItem>Personal</MenuItem>
        </FloatingPanelSubContent>
      </FloatingPanelSub>
      <MenuItem disabled>Duplicate</MenuItem>
      <FloatingPanelSeparator />
      <MenuItem checked={grid} kind="checkbox" onCheckedChange={setGrid}>
        Show grid
      </MenuItem>
      <FloatingPanelRadioGroup onValueChange={setView} value={view}>
        <MenuItem kind="radio" value="comfortable">
          Comfortable
        </MenuItem>
        <MenuItem kind="radio" value="compact">
          Compact
        </MenuItem>
      </FloatingPanelRadioGroup>
      <FloatingPanelSeparator />
      <MenuItem state="destructive">Delete</MenuItem>
    </FloatingPanel>
  );
}

function openContextMenu() {
  fireEvent.contextMenu(screen.getByText("Document canvas"), { clientX: 10, clientY: 10 });
  return screen.getByRole("menu");
}

describe("FloatingPanel context", () => {
  afterEach(cleanup);
  it("opens on right-click with a menu of items", () => {
    render(<ContextExample />);
    const menu = openContextMenu();
    expect(menu.getAttribute("data-slot")).toBe("context-menu-content");
    expect(screen.getByRole("menuitem", { name: /Rename/ })).toBeTruthy();
  });

  it("selects an item with the keyboard and closes", () => {
    const onRename = vi.fn();
    render(<ContextExample onRename={onRename} />);
    openContextMenu();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: /Rename/ }), { key: "Enter" });
    expect(onRename).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("marks a disabled item so it cannot be chosen", () => {
    render(<ContextExample />);
    openContextMenu();
    expect(
      screen.getByRole("menuitem", { name: "Duplicate" }).getAttribute("data-disabled"),
    ).not.toBeNull();
  });

  it("toggles a checkbox item and reports the selected radio item", () => {
    render(<ContextExample />);
    openContextMenu();
    const checkbox = screen.getByRole("menuitemcheckbox", { name: "Show grid" });
    expect(checkbox.getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(checkbox, { key: "Enter" });
    expect(screen.queryByRole("menu")).toBeNull();
    openContextMenu();
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Show grid" }).getAttribute("aria-checked"),
    ).toBe("false");
    expect(
      screen.getByRole("menuitemradio", { name: "Comfortable" }).getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("opens a submenu with ArrowRight and selects its command", async () => {
    render(<ContextExample />);
    openContextMenu();
    const move = screen.getByRole("menuitem", { name: "Move to" });
    move.focus();
    fireEvent.keyDown(move, { key: "ArrowRight" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Personal" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on Escape", () => {
    render(<ContextExample />);
    openContextMenu();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("styles destructive items with their variant", () => {
    render(<ContextExample />);
    openContextMenu();
    expect(screen.getByRole("menuitem", { name: "Delete" }).getAttribute("data-variant")).toBe(
      "destructive",
    );
  });
});
