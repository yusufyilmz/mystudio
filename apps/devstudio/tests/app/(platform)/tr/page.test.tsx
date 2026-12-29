// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ action: vi.fn(), example: vi.fn(), session: vi.fn() }));
vi.mock(import("@/lib/platform/home/get-home-links"), () => ({
  getHomeAction: mocks.action,
  getHomeExample: mocks.example,
  getHomeSession: mocks.session,
}));

vi.mock(import("@/lib/pageforge/access/builder-access"), () => ({
  isPageForgeEnabled: () => true,
}));
vi.mock(import("@/lib/jobs/get-config"), () => ({ jobAlertConfig: () => null }));

import Page from "@/app/(platform)/tr/page";

describe("Turkish HomePage", () => {
  beforeEach(() => {
    const guest = { href: "/login", label: "Create your portfolio", signedIn: false };
    mocks.action.mockResolvedValue(guest);
    mocks.example.mockResolvedValue("/yusufyilmz");
    mocks.session.mockResolvedValue({ action: guest, isPortfolioAdmin: null });
    class LayoutObserver {
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", LayoutObserver);
    vi.stubGlobal("ResizeObserver", LayoutObserver);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders the homepage copy in Turkish", async () => {
    const { container } = render(await Page());
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Tek stüdyo.");
    for (const link of screen.getAllByRole("link", { name: /^(Sayfa oluştur|Web siteni oluştur)/ }))
      expect(link.getAttribute("href")).toBe("/studio/sites/new");
    expect(screen.getByRole("heading", { name: /Farklı fikirler/ })).toBeTruthy();
    expect(screen.queryByRole("main")).toBeNull();
    expect(container.querySelector('header[data-context="public"]')).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
  });
});
