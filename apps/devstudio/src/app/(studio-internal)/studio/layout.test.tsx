import { renderToStaticMarkup } from "react-dom/server";

import { beforeEach, describe, expect, it, vi } from "vitest";

import AdminLayout from "./layout";
import SiteLayout from "./sites/[siteId]/layout";

const mocks = vi.hoisted(() => ({ path: "/studio", signedIn: true }));

vi.mock("next/navigation", () => ({
  useParams: () => (mocks.path === "/studio/sites/ada" ? { siteId: "ada" } : {}),
  usePathname: () => mocks.path,
}));
vi.mock("@/components/header/StudioRouteHeader", () => ({ StudioRouteHeader: () => <header /> }));
vi.mock("@/components/footer/StudioRouteFooter", () => ({ StudioRouteFooter: () => <footer /> }));
vi.mock("@/components/layout/RouteFrame", () => ({
  RouteFrame: ({ header, children, footer }: Record<string, React.ReactNode>) => (
    <>
      {header}
      <main>{children}</main>
      {footer}
    </>
  ),
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-profile-path": mocks.path }),
}));
vi.mock("@/lib/platform/home/get-home-links", () => ({
  getHomeAction: async () => ({ href: "/studio", label: "Open", signedIn: mocks.signedIn }),
}));
vi.mock("@/lib/i18n/get-interface-locale", () => ({ getInterfaceLocale: async () => "en" }));
vi.mock("@/features/assistant/StudioRouteCompanion", () => ({
  StudioRouteCompanion: () => <aside>Companion</aside>,
}));

const render = async () => renderToStaticMarkup(await AdminLayout({ children: <div>Screen</div> }));

describe("Studio layout", () => {
  beforeEach(() => {
    mocks.path = "/studio";
    mocks.signedIn = true;
  });

  it("frames Studio screens with the workspace controls", async () => {
    const html = await render();

    expect(html).toContain('data-page="studio"');
    expect(html).toContain("admin-shell");
    expect(html).toContain("Screen");
    expect(html).toContain("<aside>Companion</aside>");
    expect(html).toContain("<header></header><main>");
    expect(html).toContain("</main><footer></footer>");
  });

  it("offers no companion in an editor or to a signed-out visitor", async () => {
    mocks.path = "/ada/edit";
    const editor = await render();
    expect(editor).toContain("<header>");
    expect(editor).not.toContain("<footer>");
    expect(editor).not.toContain("Companion");
    mocks.path = "/studio";
    mocks.signedIn = false;
    expect(await render()).not.toContain("Companion");
  });

  it("uses only the nested site frame for an open site", async () => {
    mocks.path = "/studio/sites/ada";
    const site = await SiteLayout({
      children: <div>Page builder</div>,
      params: Promise.resolve({ siteId: "ada" }),
    });
    const html = renderToStaticMarkup(await AdminLayout({ children: site }));
    expect(html.match(/<main>/g)).toHaveLength(1);
    expect(html.match(/<header>/g)).toHaveLength(1);
    expect(html.match(/<footer>/g)).toHaveLength(1);
    expect(html).toContain("Page builder");
  });

  it("hides workspace controls while chat is open", async () => {
    mocks.path = "/studio/chat";
    const html = await render();
    expect(html).toContain("Screen");
    expect(html).not.toContain("<header>");
    expect(html).not.toContain("<footer>");
  });
});
