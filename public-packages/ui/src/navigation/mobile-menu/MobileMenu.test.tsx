// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Menubar } from "../../overlays/menubar";
import { MobileMenu } from "./MobileMenu";

describe("MobileMenu", () => {
  afterEach(cleanup);

  it.each([undefined, "start", "center", "end"] as const)("opens a side drawer for %s", (align) => {
    render(
      <MobileMenu align={align} label="Open" onOpenChange={vi.fn()} open>
        Browse
      </MobileMenu>,
    );
    const drawer = screen.getByRole("dialog", { name: "Menu" });
    expect(drawer.dataset.slot).toBe("drawer-content");
    expect(drawer.dataset.direction).toBe(align === "end" ? "right" : "left");
    expect(drawer.hasAttribute("aria-describedby")).toBe(false);
  });

  it("asks to open from its trigger and shows the menu when open", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <MobileMenu label="Open menu" onOpenChange={onOpenChange} open={false}>
        <Menubar
          aria-label="Sections"
          items={[{ href: "/about", label: "About" }]}
          layout="vertical"
        />
      </MobileMenu>,
    );

    const trigger = screen.getByRole("button", { name: "Open menu" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(true);

    rerender(
      <MobileMenu label="Open menu" onOpenChange={onOpenChange} open>
        <Menubar
          aria-label="Sections"
          items={[{ href: "/about", label: "About" }]}
          layout="vertical"
        />
      </MobileMenu>,
    );
    const link = screen.getByRole("link", { name: "About" });
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("names the panel and offers an explicit close action", () => {
    const onOpenChange = vi.fn();
    render(
      <MobileMenu label="Open menu" onOpenChange={onOpenChange} open>
        <a href="/about">About</a>
      </MobileMenu>,
    );

    expect(screen.getByRole("dialog", { name: "Menu" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
