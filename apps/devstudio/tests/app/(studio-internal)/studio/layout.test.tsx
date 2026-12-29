// @vitest-environment jsdom

import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { beforeEach, describe, expect, it, vi } from "vitest";

import StudioRoute from "@/app/(studio-internal)/studio/layout";
import StudioSiteRoute from "@/app/(studio-internal)/studio/sites/[siteId]/layout";
import StudioLoading from "@/components/states/StudioLoading";

const mocks = vi.hoisted(() => ({ path: "/studio", signedIn: true }));

vi.mock(import("next/navigation"), () => ({
  useParams: vi
    .fn()
    .mockImplementation(() =>
      mocks.path.startsWith("/studio/sites/ada") ? { siteId: "ada" } : {},
    ),
  usePathname: () => mocks.path,
}));
vi.mock(import("@/components/header/StudioRouteHeader"), () => ({
  StudioRouteHeader: vi
    .fn()
    .mockImplementation(({ path }: { path: string }) => <header data-path={path} />),
}));
vi.mock(import("@/components/footer/StudioRouteFooter"), () => ({
  StudioRouteFooter: vi
    .fn()
    .mockImplementation(({ path }: { path: string }) => <footer data-path={path} />),
}));
vi.mock(import("next/headers"), () => ({
  headers: async () => new Headers({ "x-profile-path": mocks.path }),
}));
vi.mock(import("@/lib/platform/home/get-home-links"), () => ({
  getHomeAction: async () => ({ href: "/studio", label: "Open", signedIn: mocks.signedIn }),
}));
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: async () => "en",
}));
vi.mock(import("@/features/assistant/StudioRouteCompanion"), () => ({
  StudioRouteCompanion: vi.fn().mockImplementation(() => <aside>Companion</aside>),
}));

async function render(children: ReactNode = <h1>Screen</h1>, chat?: ReactNode) {
  const html = renderToStaticMarkup(await StudioRoute({ chat, children }));
  return new DOMParser().parseFromString(html, "text/html").body;
}

describe("Studio layout", () => {
  beforeEach(() => {
    mocks.path = "/studio";
    mocks.signedIn = true;
  });

  it("frames workspace content, scopes its fields and keeps its companion outside main", async () => {
    const body = await render(<h1>Screen</h1>);
    const scope = body.querySelector('[data-page="studio"].studio-fields.admin-shell');
    const frame = scope?.querySelector("[data-page-frame]");
    expect(frame?.querySelector(":scope > header + main#page-content + footer")).toBeTruthy();
    expect(frame?.querySelector("main > h1")?.textContent).toBe("Screen");
    expect(frame?.querySelector("main > [data-keep-skip-link]")).toBeTruthy();
    expect(body.querySelector('a[href="#page-content"]')).not.toBeNull();
    expect(body.querySelector("main aside")).toBeNull();
    expect(body.querySelector("aside")?.textContent).toBe("Companion");
  });

  it.each([
    ["/ada/edit", false, false],
    ["/ada/review", true, true],
  ] as const)("applies the layout to %s", async (path, footer, companion) => {
    mocks.path = path;
    const body = await render();
    expect(body.querySelector("header")?.dataset.path).toBe(path);
    expect(Boolean(body.querySelector("footer"))).toBe(footer);
    expect(Boolean(body.querySelector("aside"))).toBe(companion);
    expect(body.querySelectorAll("main")).toHaveLength(1);
  });

  it("omits the companion for a signed-out visitor", async () => {
    mocks.signedIn = false;
    expect((await render()).querySelector("aside")).toBeNull();
  });

  it("places the workspace loading state directly in the real main", async () => {
    const body = await render(<StudioLoading />);
    expect(
      body.querySelector('main > [data-page-state="page"] [role="status"]')?.textContent,
    ).toContain("Loading Studio…");
    expect(body.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(body.querySelector("#admin-content")).toBeNull();
  });

  it.each([
    [<h1 key="screen">Page builder</h1>, "Page builder"],
    [<StudioLoading key="loading" />, "Loading Studio…"],
  ] as const)(
    "uses only the selected site frame for its active content",
    async (child, heading) => {
      mocks.path = "/studio/sites/ada";
      const site = await StudioSiteRoute({
        children: child,
        params: Promise.resolve({ siteId: "ada" }),
      });
      const body = await render(site);
      expect(body.querySelectorAll("main")).toHaveLength(1);
      expect(body.querySelectorAll("header")).toHaveLength(1);
      expect(body.querySelectorAll("footer")).toHaveLength(1);
      expect(body.querySelector("header")?.dataset.path).toBe("/studio/sites/ada");
      expect(body.querySelector("main h1")?.textContent).toBe(heading);
    },
  );

  it("keeps the chat overlay outside main while hiding workspace controls", async () => {
    mocks.path = "/studio/chat";
    const body = await render(<h1>Screen</h1>, <div role="dialog">Chat</div>);
    expect(body.querySelector("main h1")?.textContent).toBe("Screen");
    expect(body.querySelector("main [role=dialog]")).toBeNull();
    expect(body.querySelector("[role=dialog]")?.textContent).toBe("Chat");
    expect(body.querySelector("header, footer")).toBeNull();
  });
});
