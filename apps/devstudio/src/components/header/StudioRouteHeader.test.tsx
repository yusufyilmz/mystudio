// @vitest-environment jsdom

import { renderToStaticMarkup } from "react-dom/server";

import { act, cleanup, render as mount, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StudioRouteHeader } from "./StudioRouteHeader";

const site = "3f8b1a52-6a0e-4a53-9a3a-0c6d8b1a2f10";
const mocks = vi.hoisted(() => ({ readSite: vi.fn(), signedIn: true }));

vi.mock(
  import("@internal/lib/services/pageforge-drafts"),
  () =>
    ({
      getPageForgeDrafts: async () => ({ readSite: mocks.readSite }),
    }) as any,
);
vi.mock(import("@/lib/platform/home/get-home-links"), () => ({
  getHomeAction: async () => ({ href: "/studio", label: "Open", signedIn: mocks.signedIn }),
}));
vi.mock(import("@/lib/pageforge/access/builder-access"), () => ({
  isPageForgeEnabled: () => true,
}));
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: async () => "en",
}));
vi.mock(import("@/actions/account/save-account-locale"), () => ({
  saveAccountLocaleAction: vi.fn(),
}));
vi.mock(import("@/components/account-menu"), () => ({ ProfileMenu: () => null }) as any);
vi.mock(import("next/navigation"), async (original) => {
  const { useSyncExternalStore } = await import("react");
  const subscribe = (listener: () => void) => {
    window.addEventListener("popstate", listener);
    return () => window.removeEventListener("popstate", listener);
  };
  return {
    ...(await original()),
    usePathname: () =>
      useSyncExternalStore(
        subscribe,
        () => window.location.pathname,
        () => "/studio",
      ),
  };
});
vi.mock(import("./StudioHeaderLink"), () => ({
  StudioHeaderLink: (props) => <a {...props} />,
}));
const render = async (path = `/studio/sites/${site}`) =>
  renderToStaticMarkup(await StudioRouteHeader({ path }));

describe("StudioRouteHeader", () => {
  beforeEach(() => {
    mocks.signedIn = true;
    mocks.readSite.mockReset().mockResolvedValue({ id: site, settings: { title: "My site" } });
  });

  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", "/");
  });

  it("updates the active header destination without remounting the layout", async () => {
    window.history.replaceState(null, "", "/studio");
    mount(await StudioRouteHeader({ path: "/studio" }));
    const workspace = screen.getByRole("link", { name: "Workspace" });
    const sites = screen.getByRole("link", { name: "Sites" });
    expect(workspace.getAttribute("aria-current")).toBe("page");

    const navigate = (path: string) => {
      act(() => {
        window.history.pushState(null, "", path);
        window.dispatchEvent(new PopStateEvent("popstate"));
      });
    };
    navigate("/studio/sites");
    expect(sites.getAttribute("aria-current")).toBe("page");
    expect(workspace.getAttribute("aria-current")).toBeNull();
    navigate("/studio");
    expect(workspace.getAttribute("aria-current")).toBe("page");
    expect(sites.getAttribute("aria-current")).toBeNull();
  });

  it("keeps the active-site shortcut only on screens outside the sidebar layout", async () => {
    const root = `/studio/sites/${site}`;
    window.history.replaceState(null, "", `${root}/pages/new`);
    mount(await StudioRouteHeader({ path: root }));
    expect(screen.getByRole("link", { name: "My site" }).getAttribute("href")).toBe(root);
    act(() => {
      window.history.pushState(null, "", `${root}/pages/${site}/audience`);
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.queryByRole("link", { name: "My site" })).toBeNull();
    expect(screen.getByRole("link", { name: "Sites" })).toBeTruthy();
  });

  it("links only the site list outside a site", async () => {
    const html = await render("/studio/account");
    expect(html).toContain('href="/studio/sites"');
    expect(html).not.toContain("My site");
    expect(mocks.readSite).not.toHaveBeenCalled();
  });

  it("reads no drafts and links no sites for a signed-out visitor", async () => {
    mocks.signedIn = false;

    expect(await render()).not.toContain('href="/studio/sites');
    expect(mocks.readSite).not.toHaveBeenCalled();
  });
});
