// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SiteSidebarView } from "./SiteSidebar";

const siteId = "3f8b1a52-6a0e-4a53-9a3a-0c6d8b1a2f10";
const base = `/studio/sites/${siteId}`;
const props = {
  domains: true,
  locale: "en",
  simpleEditor: true,
  siteId,
  title: "Olive Kitchen",
} as const;

describe("SiteSidebar", () => {
  afterEach(cleanup);

  it("marks the collection for nested entries and retains simple editor links", () => {
    render(<SiteSidebarView {...props} pathname={`${base}/collections/menu/pasta`} />);
    const nav = within(screen.getByRole("complementary", { name: "Site navigation" }));

    expect(nav.getByRole("link", { name: "Collections" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(nav.getByRole("link", { name: "Settings" }).getAttribute("href")).toBe(
      `${base}/settings?editor=simple`,
    );
    expect(nav.getByRole("link", { name: "Domains" }).getAttribute("href")).toBe(
      `${base}/domains?editor=simple`,
    );
    expect(
      nav.getAllByRole("link").filter((link) => link.hasAttribute("aria-current")),
    ).toHaveLength(1);
  });

  it("keeps its collapsed state while the active route changes", () => {
    const { rerender } = render(<SiteSidebarView {...props} pathname={base} />);
    const sidebar = screen.getByRole("complementary", { name: "Site navigation" });
    fireEvent.click(within(sidebar).getByRole("button", { name: "Collapse sidebar" }));
    rerender(<SiteSidebarView {...props} pathname={`${base}/settings`} />);

    expect(screen.getByRole("complementary", { name: "Site navigation" })).toBe(sidebar);
    expect(sidebar.dataset.state).toBe("icon");
    expect(
      within(sidebar).getByRole("link", { name: "Settings" }).getAttribute("aria-current"),
    ).toBe("page");
  });

  it("groups page audience under Pages and omits unavailable domains", () => {
    render(<SiteSidebarView {...props} domains={false} pathname={`${base}/pages/home/audience`} />);
    const nav = within(screen.getByRole("complementary", { name: "Site navigation" }));
    expect(nav.getByRole("link", { name: "Pages" }).getAttribute("aria-current")).toBe("page");
    expect(nav.queryByRole("link", { name: "Domains" })).toBeNull();
  });
});
