// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { NavigationMenu } from "./NavigationMenu";
import { NavigationMenuNavbarItem } from "./NavigationMenuNavbarItem";

describe("NavigationMenuNavbarItem", () => {
  afterEach(cleanup);

  it("renders a trigger button with its chevron and active mark", () => {
    render(
      <NavigationMenu aria-label="Main" withBackground>
        <NavigationMenuNavbarItem active label="Overview" showChevron value="overview" />
      </NavigationMenu>,
    );

    const trigger = screen.getByRole("button", { name: "Overview" });
    expect(screen.getByRole("list").classList).toContain("navigation-menu-background");
    expect(trigger.classList).toContain("navigation-menu-item");
    expect(trigger.getAttribute("data-active")).toBe("true");
    expect(trigger.querySelector("svg")).not.toBeNull();
  });

  it("hides the chevron when showChevron is off", () => {
    render(
      <NavigationMenu aria-label="Main">
        <NavigationMenuNavbarItem label="Docs" value="docs" />
      </NavigationMenu>,
    );

    const trigger = screen.getByRole("button", { name: "Docs" });
    expect(trigger.getAttribute("data-active")).toBeNull();
    expect(trigger.querySelector("svg")).toBeNull();
  });
});
