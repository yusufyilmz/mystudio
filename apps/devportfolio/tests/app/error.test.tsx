// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";

import ErrorPage from "@/app/error";

describe("MyDevPortfolio error boundary", () => {
  afterEach(cleanup);

  it("offers a localized retry in the existing frame", () => {
    const retry = vi.fn();
    const reset = vi.fn();
    render(
      <LocaleProvider locale="tr" messages={getMessages("tr")}>
        <ErrorPage reset={reset} retry={retry} />
      </LocaleProvider>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Bu sayfa yüklenemedi" })).toBeTruthy();
    expect(screen.queryByRole("main")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Tekrar dene" }));
    expect(retry).toHaveBeenCalledOnce();
    expect(reset).not.toHaveBeenCalled();
  });

  it("resets the boundary when the router only supplies reset", () => {
    const reset = vi.fn();
    render(<ErrorPage reset={reset} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledOnce();
  });
});
