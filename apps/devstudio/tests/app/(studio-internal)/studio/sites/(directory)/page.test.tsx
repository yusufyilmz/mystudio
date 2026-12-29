// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import SitesPage from "@/app/(studio-internal)/studio/sites/(directory)/page";

vi.mock(import("@/actions/pageforge/sites"), () => ({
  createSite: vi.fn(),
}));
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: async () => "en",
}));
vi.mock(import("@/lib/pageforge/access/builder-access"), () => ({
  requirePageForgeBuilder: vi.fn().mockResolvedValue({
    listSites: vi.fn().mockRejectedValue(new Error("fixture list read failed")),
    usage: vi.fn().mockRejectedValue(new Error("fixture usage read failed")),
  }),
}));
vi.mock(import("next/navigation"), async (original) => ({
  ...(await original()),
  useRouter: vi.fn().mockReturnValue({ refresh: vi.fn() }),
}));

describe("Site directory route", () => {
  afterEach(cleanup);

  it("keeps creation available when the private list and quota reads fail", async () => {
    render(await SitesPage({ searchParams: Promise.resolve({}) }));

    expect(screen.getByRole("heading", { level: 1, name: "Site Builder" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("We couldn’t load your sites");
    expect(screen.getByRole("button", { name: "Create site" })).toBeTruthy();
  });
});
