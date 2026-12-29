// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";

import NotFoundRoute from "@/app/not-found";

const router = vi.hoisted(() => ({ back: vi.fn(), replace: vi.fn() }));
vi.mock(import("next/navigation"), async (importOriginal) => ({
  ...(await importOriginal()),
  useRouter: vi.fn().mockReturnValue(router),
}));

describe("Missing route", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("keeps the Turkish 404 label, Back action and home link", () => {
    render(
      <LocaleProvider locale="tr" messages={getMessages("tr")}>
        <NotFoundRoute />
      </LocaleProvider>,
    );
    const main = screen.getByRole("main");
    expect(screen.getByRole("region").parentElement).toBe(main);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Sayfa Bulunamadı");
    expect(screen.getByRole("status").textContent).toContain("404 hatası");
    fireEvent.click(screen.getByRole("button", { name: "Geri dön" }));
    expect(router.back).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Ana sayfaya git" }).getAttribute("href")).toBe("/");
  });
});
