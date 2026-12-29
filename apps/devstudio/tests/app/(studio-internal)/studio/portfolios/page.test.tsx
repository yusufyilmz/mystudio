// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import PortfolioManager from "@/app/(studio-internal)/studio/portfolios/page";

const { list, notFound } = vi.hoisted(() => ({
  list: vi.fn(),
  notFound: vi.fn<() => never>(),
}));
vi.mock(
  import("@internal/lib/services/managed-portfolios"),
  () =>
    ({
      listManagedPortfolios: list,
    }) as any,
);
vi.mock(
  import("@/actions/portfolios/managed"),
  () => ({ createManagedPortfolioAction: vi.fn() }) as any,
);
vi.mock(import("@/lib/i18n/get-interface-locale"), () => ({
  getInterfaceLocale: async () => "en",
}));
vi.mock(import("next/navigation"), async (actual) => ({
  ...(await actual()),
  notFound,
  useRouter: vi.fn().mockReturnValue({ prefetch: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}));

async function show(page?: string) {
  render(await PortfolioManager({ searchParams: Promise.resolve({ page }) }));
}

describe("Managed portfolio list route", () => {
  beforeEach(() => list.mockReset());
  afterEach(cleanup);

  it("preserves administrator access checks", async () => {
    const missing = new Error("NEXT_HTTP_ERROR_FALLBACK;404");
    notFound.mockImplementationOnce(() => {
      throw missing;
    });
    list.mockImplementationOnce(async () => {
      throw new Error("Forbidden");
    });
    await expect(PortfolioManager({ searchParams: Promise.resolve({}) })).rejects.toBe(missing);
    expect(notFound).toHaveBeenCalledOnce();
  });

  it("leaves creation, heading and previous page available on list failure", async () => {
    list.mockResolvedValue({ ok: false });
    await show("2");
    expect(list).toHaveBeenCalledWith(2);
    expect(screen.getByRole("heading", { level: 1, name: "Manage portfolios" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Create a portfolio" })).toBeTruthy();
    const alert = screen.getByRole("alert");
    expect(alert.closest('[data-page-state="panel"]')).not.toBeNull();
    expect(alert.textContent).toContain("Could not load portfolios");
    expect(screen.getByRole("link", { name: "Try again" }).getAttribute("href")).toBe(
      "/studio/portfolios?page=2",
    );
    expect(screen.getByRole("link", { name: "Previous page" }).getAttribute("href")).toBe(
      "?page=1",
    );
  });

  it("shows a first empty collection below its heading without a search-miss state", async () => {
    list.mockResolvedValue({ hasNext: false, ok: true, portfolios: [] });
    await show();
    expect(list).toHaveBeenCalledWith(0);
    expect(screen.getByRole("heading", { level: 2, name: "Managed portfolios" })).toBeTruthy();
    const empty = screen.getByRole("heading", { level: 3, name: "No temporary portfolios yet" });
    expect(empty.closest('[data-page-state="stack"]')).not.toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("offers previous-page navigation when a later collection page becomes empty", async () => {
    list.mockResolvedValue({ hasNext: false, ok: true, portfolios: [] });
    await show("1");
    expect(screen.getByRole("link", { name: "Previous page" }).getAttribute("href")).toBe(
      "?page=0",
    );
    expect(screen.queryByText("No temporary portfolios yet")).toBeNull();
  });
});
