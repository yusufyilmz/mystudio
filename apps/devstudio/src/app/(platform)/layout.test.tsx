// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import LegalRoute from "./auth/layout";
import AuthRoute from "./login/layout";
import PortfolioRoute from "./portfolios/layout";

vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: async () => "en" as const,
}));
vi.mock(import("@/lib/platform/home/get-home-links"), () => ({
  getHomeAction: async () => ({ href: "/login", label: "Sign in", signedIn: false }),
}));

describe("Platform route layouts", () => {
  afterEach(cleanup);

  it.each([
    ["login", AuthRoute, false],
    ["legal", LegalRoute, true],
  ] as const)("shows the correct navigation for %s", async (name, Route, signIn) => {
    const { container } = render(await Route({ children: <p>{name}</p> }));
    expect(screen.getByRole("main").textContent).toContain(name);
    const header = container.querySelector('header[data-context="public"]');
    expect(header).toBeTruthy();
    expect(Boolean(header?.querySelector('a[href="/login"]'))).toBe(signIn);
    expect(screen.getByRole("contentinfo")).toBeTruthy();
  });

  it("keeps portfolio examples free of platform controls", () => {
    render(<PortfolioRoute>Example</PortfolioRoute>);
    expect(screen.getByRole("main").textContent).toContain("Example");
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
  });
});
