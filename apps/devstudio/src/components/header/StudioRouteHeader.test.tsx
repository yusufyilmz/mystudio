import { renderToStaticMarkup } from "react-dom/server";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { StudioRouteHeader } from "./StudioRouteHeader";

const site = "3f8b1a52-6a0e-4a53-9a3a-0c6d8b1a2f10";
const mocks = vi.hoisted(() => ({ readSite: vi.fn(), signedIn: true }));

vi.mock(import("@internal/lib/services/pageforge-drafts"), () => ({
  getPageForgeDrafts: async () => ({ readSite: mocks.readSite }),
}));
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
vi.mock(import("@/components/account-menu"), () => ({ ProfileMenu: () => null }));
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

  it("links the member's open site beside the site list", async () => {
    const html = await render();
    expect(html).toContain('href="/studio/sites"');
    expect(html).toContain(`href="/studio/sites/${site}"`);
    expect(html).toContain("My site");
    expect(html).toContain("Switch language");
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
