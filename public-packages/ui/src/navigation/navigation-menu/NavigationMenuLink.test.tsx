// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { NavigationMenu } from "./NavigationMenu";
import { NavigationMenuItem } from "./NavigationMenuItem";
import { NavigationMenuLink } from "./NavigationMenuLink";
import { NavigationMenuPanel } from "./NavigationMenuPanel";

const HostLink = ({ href, ...props }: { href: string }) => (
  <a data-host="true" href={href} {...props} />
);

describe("NavigationMenuLink", () => {
  afterEach(cleanup);

  it("renders a link to its destination with a description", () => {
    render(
      <NavigationMenu aria-label="Main">
        <NavigationMenuItem label="Explore" value="explore">
          <NavigationMenuPanel>
            <NavigationMenuLink
              description="Start with a complete page."
              href="/templates"
              title="Templates"
            />
          </NavigationMenuPanel>
        </NavigationMenuItem>
      </NavigationMenu>,
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Explore" }), {
      button: 0,
      ctrlKey: false,
      pointerType: "mouse",
    });
    fireEvent.click(screen.getByRole("button", { name: "Explore" }));

    const link = screen.getByRole("link", { name: /Templates/ });
    expect(link.getAttribute("href")).toBe("/templates");
    expect(link.textContent).toContain("Start with a complete page.");
  });

  it("renders through the host link component", () => {
    render(
      <NavigationMenu aria-label="Main">
        <NavigationMenuItem label="Docs" value="docs">
          <NavigationMenuPanel>
            <NavigationMenuLink href="/docs" linkAs={HostLink} presentation="quiet" title="Guide" />
          </NavigationMenuPanel>
        </NavigationMenuItem>
      </NavigationMenu>,
    );

    fireEvent.pointerDown(screen.getByRole("button", { name: "Docs" }), {
      button: 0,
      ctrlKey: false,
      pointerType: "mouse",
    });
    fireEvent.click(screen.getByRole("button", { name: "Docs" }));

    expect(screen.getByRole("link", { name: /Guide/ }).getAttribute("data-host")).toBe("true");
  });
});
