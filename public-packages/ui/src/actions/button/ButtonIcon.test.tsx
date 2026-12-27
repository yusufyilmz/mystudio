// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, expectTypeOf, it } from "vitest";

import {
  Button,
  type ButtonOptions,
  type ButtonProps,
  type ButtonSize,
  type ButtonVariant,
} from "./index";

describe("Button icon sizes", () => {
  afterEach(cleanup);

  it("requires labels on icon buttons and links", () => {
    expectTypeOf<{ size: "icon-md"; tooltip: string }>().toExtend<ButtonProps>();
    expectTypeOf<{ href: "/"; size: "icon-md"; tooltip: string }>().toExtend<ButtonProps>();
    expectTypeOf<"icon">().not.toExtend<ButtonSize>();
    expectTypeOf<{ size: "icon-md" }>().not.toExtend<ButtonProps>();
    expectTypeOf<{ href: "/"; size: "icon-xl" }>().not.toExtend<ButtonProps>();
    expectTypeOf<{ size: "icon-lg"; "aria-label": string; href: "/" }>().toExtend<ButtonProps>();
    expectTypeOf<"default">().not.toExtend<ButtonSize>();
    expectTypeOf<ButtonVariant>().toEqualTypeOf<
      "primary" | "secondary" | "outline" | "glass" | "ghost" | "link" | "destructive"
    >();
    expectTypeOf<NonNullable<ButtonOptions["size"]>>().toEqualTypeOf<ButtonSize>();
    expectTypeOf<NonNullable<ButtonOptions["variant"]>>().toEqualTypeOf<ButtonVariant>();
    expectTypeOf<Extract<keyof ButtonOptions, "presentation" | "motion">>().toBeNever();
    render(
      <Button aria-label="View project" href="/project" size="icon-xl" variant="outline">
        +
      </Button>,
    );
    const link = screen.getByRole("link", { name: "View project" });
    expect(link.getAttribute("href")).toBe("/project");
    expect(link.classList.contains("size-10")).toBe(true);
  });

  it("names square controls from the tooltip before it opens and leaves text labels alone", () => {
    render(
      <>
        <Button size="icon-md" tooltip="Add project">
          +
        </Button>
        <Button href="/preview" size="icon-sm" tooltip="Preview project">
          ↗
        </Button>
        <Button disabled size="icon-lg" tooltip="Remove project">
          ×
        </Button>
        <Button tooltip="Save changes">Save</Button>
      </>,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.getByRole("button", { name: "Add project" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Preview project" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remove project" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Save" }).hasAttribute("aria-label")).toBe(false);
  });

  it("defaults square controls to a hover-only primary tint, including disabled ghost icons", () => {
    render(
      <>
        <Button aria-label="Add" size="icon-md">
          +
        </Button>
        <Button aria-label="Preview" href="/preview" size="icon-md">
          ↗
        </Button>
        <Button aria-label="Remove" disabled size="icon-lg" variant="ghost">
          ×
        </Button>
        <Button startIcon={<span>+</span>}>Create</Button>
      </>,
    );
    for (const name of ["Add", "Preview", "Remove"]) {
      const control = screen.getByLabelText(name);
      expect(control.dataset.variant).toBe("ghost");
      expect(control.classList).toContain("bg-transparent");
      expect(control.classList).toContain("hover:bg-primary-lighter");
      expect(control.classList).not.toContain("hover:bg-muted");
      expect(control.classList).not.toContain("disabled:bg-muted");
    }
    expect(screen.getByText("Create").classList).toContain("bg-primary");
  });

  it("keeps a native button", () => {
    render(
      <Button aria-label="Add project" size="icon-lg" variant="ghost">
        +
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Add project" });
    expect(button.tagName).toBe("BUTTON");
    expect(button.getAttribute("type")).toBe("button");
  });
});
