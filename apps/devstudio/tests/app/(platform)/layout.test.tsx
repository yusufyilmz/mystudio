// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getMessages, type Locale } from "@internal/config/i18n";

import PlatformError from "@/app/(platform)/error";
import PlatformLayout from "@/app/(platform)/layout";
import PlatformNotFound from "@/app/(platform)/not-found";
import Page from "@/app/(platform)/page";

const guest = { href: "/login", label: "Sign in", signedIn: false };
const mocks = vi.hoisted(() => ({
  action: vi.fn(),
  locale: vi.fn<() => Promise<Locale>>(),
  path: vi.fn<() => string>(),
  push: vi.fn(),
  segment: vi.fn<() => string | null>(),
}));

vi.mock(import("next/navigation"), async (original) => ({
  ...(await original()),
  usePathname: mocks.path,
  useRouter: vi.fn().mockReturnValue({ back: vi.fn(), push: mocks.push }),
  useSearchParams: vi.fn().mockReturnValue(new URLSearchParams()),
  useSelectedLayoutSegment: mocks.segment,
}));
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: mocks.locale,
}));
vi.mock(import("@/lib/platform/home/get-home-links"), () => ({
  getHomeAction: mocks.action,
  getHomeExample: async () => null,
}));
vi.mock(import("@/lib/pageforge/access/builder-access"), () => ({
  isPageForgeEnabled: () => true,
}));
vi.mock(import("@/components/account-menu"), () => ({
  ProfileMenu: vi.fn().mockImplementation(() => <button type="button">Account</button>),
}));

function landmarks() {
  const main = screen.getByRole("main");
  const headers = screen.getAllByRole("banner").filter((element) => !main.contains(element));
  const footers = screen.getAllByRole("contentinfo").filter((element) => !main.contains(element));
  if (headers.length !== 1 || footers.length !== 1 || !headers[0] || !footers[0]) {
    throw new Error("Expected one platform header and footer outside main");
  }
  return {
    footer: footers[0],
    header: headers[0],
    main,
  };
}

describe("Platform layout", () => {
  beforeEach(() => {
    mocks.action.mockResolvedValue(guest);
    mocks.locale.mockResolvedValue("en");
    mocks.path.mockReturnValue("/");
    mocks.segment.mockReturnValue(null);
    class LayoutObserver {
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", LayoutObserver);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("surrounds the home content with a single persistent platform pair", async () => {
    const { rerender } = render(await PlatformLayout({ auth: null, children: await Page() }));
    const { footer, header, main } = landmarks();
    expect(main.id).toBe("page-content");
    expect(within(main).getByRole("heading", { level: 1 }).textContent).toContain("One studio.");
    expect(header.querySelector('a[href="#examples"]')).toBeTruthy();
    expect(within(footer).getByRole("link", { name: "Privacy Policy" })).toBeTruthy();

    mocks.path.mockReturnValue("/auth/privacy");
    mocks.segment.mockReturnValue("auth");
    rerender(await PlatformLayout({ auth: null, children: <h1>Privacy Policy</h1> }));
    expect(landmarks().header).toBe(header);
    expect(landmarks().footer).toBe(footer);
    expect(within(main).getByRole("heading", { level: 1, name: "Privacy Policy" })).toBeTruthy();
    expect(header.querySelector('a[href="/#examples"]')).toBeTruthy();
  });

  it("keeps Turkish backdrop content and its sign-in opener when login is intercepted", async () => {
    mocks.path.mockReturnValue("/tr");
    mocks.segment.mockReturnValue("tr");
    const renderFrame = () =>
      PlatformLayout({ auth: <p>Intercepted login</p>, children: <h1>Tek stüdyo.</h1> });
    const { rerender } = render(await renderFrame());
    mocks.path.mockReturnValue("/login");
    rerender(await renderFrame());
    const { main, header } = landmarks();
    expect(within(header).getByRole("link", { name: "Giriş yap" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "İçeriğe geç" }).getAttribute("href")).toBe(
      "#page-content",
    );
    expect(main.contains(screen.getByText("Intercepted login"))).toBe(false);
  });

  it("suppresses the sign-in entry and stale overlay on the direct login page", async () => {
    mocks.path.mockReturnValue("/login");
    mocks.segment.mockReturnValue("login");
    render(await PlatformLayout({ auth: <p>Intercepted login</p>, children: <h1>Login</h1> }));
    const { main, header, footer } = landmarks();
    expect(main.textContent).toContain("Login");
    expect(screen.queryByText("Intercepted login")).toBeNull();
    expect(header.querySelector('a[href="/login"]')).toBeNull();
    expect(footer.querySelector('a[href="/login"]')).toBeNull();
  });

  it("shows the signed-in menu and keeps platform recovery inside main", async () => {
    mocks.action.mockResolvedValue({ href: "/studio", label: "My studio", signedIn: true });
    mocks.locale.mockResolvedValue("tr");
    mocks.path.mockReturnValue("/portfolios/examples/missing");
    mocks.segment.mockReturnValue("portfolios");
    const retry = vi.fn();
    const missing = await PlatformLayout({ auth: null, children: <PlatformNotFound /> });
    const { rerender } = render(missing);
    const { main, header, footer } = landmarks();
    const labels = getMessages("tr").pages.recoveryActions;
    expect(within(header).getByRole("button", { name: "Account" })).toBeTruthy();
    expect(header.querySelector('a[href="/tr#examples"]')).toBeTruthy();
    expect(main.firstElementChild?.getAttribute("data-variant")).toBe("not-found");
    fireEvent.click(within(main).getByRole("button", { name: labels.goHome }));
    expect(mocks.push).toHaveBeenLastCalledWith("/tr");

    rerender(await PlatformLayout({ auth: null, children: <PlatformError retry={retry} /> }));
    expect(landmarks().footer).toBe(footer);
    expect(main.firstElementChild?.getAttribute("data-variant")).toBe("load-error");
    fireEvent.click(within(main).getByRole("button", { name: labels.retry }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
