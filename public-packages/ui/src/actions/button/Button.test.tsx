// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "./Button";
import { buttonVariants } from "./styles";

describe("Button", () => {
  afterEach(cleanup);

  it("shows a tooltip on focus without changing the icon button or its accessible name", async () => {
    const onClick = vi.fn();
    render(
      <Button aria-label="Add" onClick={onClick} size="icon-md" tooltip="Add a project">
        +
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Add" });
    expect(button.classList.contains("size-8")).toBe(true);
    expect(button.hasAttribute("tooltip")).toBe(false);
    fireEvent.focus(button);
    expect((await screen.findByRole("tooltip")).textContent).toBe("Add a project");
    fireEvent.keyDown(button, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("suppresses hints for disabled and loading buttons", () => {
    render(
      <>
        <Button disabled tooltip="Disabled">
          Save
        </Button>
        <Button loading tooltip="Pending">
          Send
        </Button>
      </>,
    );
    for (const control of screen.getAllByRole("button")) {
      fireEvent.focus(control);
      expect(screen.queryByRole("tooltip")).toBeNull();
    }
  });

  it("keeps the link destination when showing a tooltip", async () => {
    render(
      <Button href="#preview" tooltip="Preview changes">
        Preview
      </Button>,
    );
    const link = screen.getByRole("link");
    fireEvent.focus(link);
    expect((await screen.findByRole("tooltip")).textContent).toBe("Preview changes");
    expect(link.getAttribute("href")).toBe("#preview");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("keeps a plain anchor free of layers and motion attributes", () => {
    render(<Button href="/home">Home</Button>);
    const link = screen.getByRole("link");
    expect(link.innerHTML).toBe("Home");
    expect(link.hasAttribute("data-hover-effect")).toBe(false);
    expect(link.hasAttribute("data-appearance")).toBe(false);
  });

  it("gives a decorated router link its original destination and button layers", () => {
    const href = { pathname: "/home", query: { page: 2 } };
    const RouterLink = vi.fn(({ href: destination, ...props }: { href: typeof href }) => (
      <a href={destination.pathname} {...props} />
    ));
    render(
      <Button effect="aurora" hoverEffect="sweep" href={href} linkAs={RouterLink} variant="primary">
        Home
      </Button>,
    );
    expect(RouterLink.mock.calls[0]?.[0].href).toBe(href);
    const link = screen.getByRole("link");
    expect(link.querySelector('span[aria-hidden="true"]')).toBeTruthy();
    expect(link.className).toContain(buttonVariants.hoverEffectClass.sweep);
    expect(link.textContent).toBe("Home");
  });

  it("renders a native button with type=button by default", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("type")).toBe("button");
    expect(button.getAttribute("data-variant")).toBe("primary");
    expect(button.getAttribute("data-size")).toBe("md");
  });

  it("uses the press motion class only when enabled and not loading", () => {
    const { rerender } = render(<Button>Save</Button>);
    expect(screen.getByRole("button").classList.contains("motion-press")).toBe(true);

    rerender(<Button disabled>Save</Button>);
    expect(screen.getByRole("button").classList.contains("motion-press")).toBe(false);

    rerender(<Button loading>Save</Button>);
    expect(screen.getByRole("button").classList.contains("motion-press")).toBe(false);
  });

  it("keeps its label in place and shows a progress bar while loading", () => {
    render(
      <Button loading loadingLabel="Saving">
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Saving" });
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.hasAttribute("disabled")).toBe(true);
    expect(screen.getByText("Save")).toBeTruthy();
    const status = screen.getByRole("status", { name: "Saving" });
    expect(status.dataset.slot).toBe("button-loading");
    expect(status.firstElementChild?.classList.contains("motion-button-progress")).toBe(true);
    expect(button.querySelector('[data-slot="spinner"]')).toBeNull();
  });

  it("does not fire clicks while loading", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    screen.getByRole("button").click();
    expect(onClick).not.toHaveBeenCalled();
  });

  it("lets custom layouts use Button behavior without applying a visual variant", () => {
    render(
      <Button borderEffect="beam" className="grid" unstyled>
        Custom
      </Button>,
    );
    const control = screen.getByRole("button", { name: "Custom" });
    expect(control.className).toBe("grid");
    expect(control.hasAttribute("data-variant")).toBe(false);
    expect(control.hasAttribute("data-border-effect")).toBe(false);
    expect(control.getAttribute("type")).toBe("button");
  });

  it("exposes variant and size as data attributes", () => {
    render(
      <Button size="sm" variant="outline">
        Save
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button.getAttribute("data-variant")).toBe("outline");
    expect(button.getAttribute("data-size")).toBe("sm");
  });

  it.each(["icon-xs", "icon-sm", "icon-md", "icon-lg", "icon-xl"] as const)(
    "keeps ghost %s controls flat",
    (size) => {
      render(
        <Button aria-label="Add" size={size} variant="ghost">
          +
        </Button>,
      );
      const button = screen.getByRole("button", { name: "Add" });
      expect(button.classList).toContain("border-0");
      expect(button.classList).toContain("bg-transparent");
      expect(button.classList).toContain("text-inherit");
      expect(button.classList).toContain("shadow-none");
    },
  );

  it("supports the compact icon-control dimensions and accessible loading state", () => {
    const { rerender } = render(
      <Button aria-label="Save changes" size="icon-xs" type="submit" variant="ghost">
        <span aria-hidden="true">+</span>
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save changes" });
    expect(button.getAttribute("type")).toBe("submit");
    expect(button.className).toContain("size-6");
    expect(button.className).toContain("rounded-md");

    rerender(
      <Button
        aria-label="Save changes"
        loading
        loadingLabel="Saving"
        size="icon-lg"
        type="submit"
        variant="ghost"
      >
        <span aria-hidden="true">+</span>
      </Button>,
    );
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("status", { name: "Saving" })).toBeTruthy();
  });

  it("supports icons on outline buttons", () => {
    render(
      <Button startIcon={<span aria-hidden="true">+</span>} variant="outline">
        Create project
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Create project" });
    expect(button.getAttribute("data-slot")).toBe("button");
    expect(button.getAttribute("data-variant")).toBe("outline");
    expect(button.className).toContain("h-8");
    expect(button.textContent).toBe("+Create project");
  });

  it("uses a native anchor for expressive navigation, including a new-tab destination", () => {
    render(
      <Button
        href="/studio/sites"
        rel="noopener"
        startIcon={<span aria-hidden="true">↗</span>}
        target="_blank"
        variant="outline"
      >
        Open site
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Open site" });
    expect(link.getAttribute("href")).toBe("/studio/sites");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener");
    expect(link.getAttribute("data-variant")).toBe("outline");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("applies the landing size to links as well as buttons", () => {
    render(
      <Button href="/start" size="landing">
        Start
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Start" });
    expect(link.dataset.size).toBe("landing");
    expect(link.className).toContain("min-h-[48px]");
    expect(link.className).toContain("text-primary-foreground");
  });
});
