// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "@mystudio/ui/locale";

import ErrorRoute from "@/app/error";

const router = vi.hoisted(() => ({ back: vi.fn(), replace: vi.fn() }));
vi.mock(import("next/navigation"), async (importOriginal) => ({
  ...(await importOriginal()),
  useRouter: vi.fn().mockReturnValue(router),
}));

describe("Error route", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("announces the server error and replaces the failed entry on Home", () => {
    render(
      <LocaleProvider locale="tr">
        <ErrorRoute />
      </LocaleProvider>,
    );
    const main = screen.getByRole("main");
    expect(screen.getByRole("region").parentElement).toBe(main);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Sunucu İç Hatası");
    expect(screen.getByRole("alert").textContent).toContain("Sunucu hatası");
    fireEvent.click(screen.getByRole("button", { name: "Geri dön" }));
    expect(router.back).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Ana sayfaya git" }));
    expect(router.replace).toHaveBeenCalledWith("/");
  });
});
