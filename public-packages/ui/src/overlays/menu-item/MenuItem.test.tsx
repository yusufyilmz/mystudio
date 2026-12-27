// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FloatingPanel } from "../floating-panel";
import { MenuItem } from "./MenuItem";

describe("MenuItem", () => {
  afterEach(cleanup);

  it("runs a standalone action once and respects a cancelled click", () => {
    const onSelect = vi.fn();
    render(
      <>
        <MenuItem onSelect={onSelect}>Pin</MenuItem>
        <MenuItem onClick={(event: React.MouseEvent) => event.preventDefault()} onSelect={onSelect}>
          Unpin
        </MenuItem>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Pin" }));
    fireEvent.click(screen.getByRole("button", { name: "Unpin" }));
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("keeps a navigation link on the host router and the current page accessible", () => {
    render(
      <MenuItem
        aria-current="page"
        borderAccent={{ gradient: "linear-gradient(red, blue)", position: "left", size: 5 }}
        borderEffect="luminous"
        effect="spotlight"
        hoverEffect="lift"
        href="/billing"
        linkAs={(props: React.ComponentProps<"a">) => <a {...props} data-router="host" />}
        nav
      >
        Billing
      </MenuItem>,
    );
    const link = screen.getByRole("link", { current: "page", name: "Billing" });
    expect(link.getAttribute("data-router")).toBe("host");
    expect(link.classList).toContain("navigation-menu-item");
    expect(link.getAttribute("href")).toBe("/billing");
    expect(link.dataset.borderEffect).toBe("luminous");
    expect(link.dataset.hoverEffect).toBe("lift");
    expect(link.dataset.borderAccent).toBe("left");
    const stripe = link.querySelector<HTMLElement>('[data-layer="border-accent"]');
    expect(stripe?.style.width).toBe("5px");
    expect(stripe?.style.background).toBe("linear-gradient(red, blue)");
    fireEvent.pointerMove(link, { clientX: 16, clientY: 7 });
    expect(link.style.getPropertyValue("--spot-x")).toBe("16px");
  });

  it("can turn off the active stripe independently of the button effects", () => {
    render(
      <MenuItem aria-current="page" borderAccent="none" effect="shimmer" hoverEffect="sweep" nav>
        Projects
      </MenuItem>,
    );
    const item = screen.getByRole("button", { name: "Projects" });
    expect(item.dataset.borderAccent).toBe("none");
    expect(item.dataset.hoverEffect).toBe("sweep");
    expect(item.querySelector(".motion-shimmer")).toBeTruthy();
  });

  it("supports effects on ordinary actions and suppresses them when disabled", () => {
    const props = { borderAccent: "top", borderEffect: "beam", effect: "aurora" } as const;
    const { rerender } = render(<MenuItem {...props}>Pin</MenuItem>);
    const action = screen.getByRole("button", { name: "Pin" });
    expect(action.dataset.effect).toBe("aurora");
    expect(action.dataset.borderEffect).toBe("beam");
    expect(action.dataset.borderAccent).toBe("top");
    rerender(
      <MenuItem {...props} state="disabled">
        Pin
      </MenuItem>,
    );
    expect(action.dataset.effect).toBe("none");
    expect(action.dataset.borderEffect).toBeUndefined();
    expect(action.dataset.borderAccent).toBeUndefined();
  });

  it("keeps the original child and selection handler inside a menu", () => {
    const select = vi.fn();
    const move = vi.fn();
    render(
      <FloatingPanel defaultOpen mode="menu" trigger={<button type="button">Open</button>}>
        <MenuItem
          asChild
          borderAccent="right"
          effect="spotlight"
          onPointerMove={move}
          onSelect={select}
        >
          <a href="#billing">Billing</a>
        </MenuItem>
      </FloatingPanel>,
    );
    const link = screen.getByRole("menuitem", { name: "Billing" });
    expect(link.getAttribute("href")).toBe("#billing");
    expect(link.querySelector('[data-layer="border-accent"]')).toBeTruthy();
    fireEvent.pointerMove(link, { clientX: 9, clientY: 3 });
    expect(move).toHaveBeenCalledOnce();
    expect(link.style.getPropertyValue("--spot-x")).toBe("9px");
    fireEvent.click(link);
    expect(select).toHaveBeenCalledOnce();
  });

  it("renders a link when given an href and a disabled button otherwise", () => {
    const { unmount } = render(
      <MenuItem href="/portfolio" icon={<span>i</span>} presentation="rounded">
        My portfolio
      </MenuItem>,
    );
    expect(screen.getByRole("link", { name: "My portfolio" }).getAttribute("href")).toBe(
      "/portfolio",
    );
    unmount();

    render(
      <MenuItem presentation="rounded" showIcon={false} state="disabled">
        Sign out
      </MenuItem>,
    );
    expect(screen.getByRole("button", { name: "Sign out" }).hasAttribute("disabled")).toBe(true);
  });

  it("drops the destination and handler of a disabled link", () => {
    const onClick = vi.fn();
    render(
      <MenuItem href="/billing" onClick={onClick} presentation="rounded" state="disabled">
        Billing
      </MenuItem>,
    );
    const link = screen.getByRole("link", { name: "Billing" });
    fireEvent.click(link);

    expect(link.hasAttribute("href")).toBe(false);
    expect(link.getAttribute("aria-disabled")).toBe("true");
    expect(onClick).not.toHaveBeenCalled();
  });
});
