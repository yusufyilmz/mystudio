// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createThemeStore, ThemeProvider } from "../../providers";
import { ThemeModeToggle } from "./ThemeModeToggle";

describe("ThemeModeToggle", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    localStorage.removeItem("test:mode-toggle");
  });

  it("switches from the resolved system mode and back with a single button", () => {
    vi.stubGlobal("matchMedia", () => ({
      addEventListener: vi.fn(),
      matches: true,
      removeEventListener: vi.fn(),
    }));
    const store = createThemeStore({ storageKey: "test:mode-toggle", version: 1 });
    render(
      <ThemeProvider defaultMode="system" store={store}>
        <ThemeModeToggle />
      </ThemeProvider>,
    );

    const button = screen.getByRole("button");
    expect(button.title).toBe("Switch to light theme");
    expect(button.getAttribute("aria-label")).toBe(button.title);
    fireEvent.click(button);
    expect(store.getState().activeMode).toBe("light");
    expect(button.title).toBe("Switch to dark theme");
    fireEvent.click(button);
    expect(store.getState().activeMode).toBe("dark");
  });

  it("uses the supplied label and class on the button", () => {
    render(<ThemeModeToggle className="header-toggle" label="Temayı değiştir" />);
    const button = screen.getByRole("button", { name: "Temayı değiştir" });
    expect(button.title).toBe("Temayı değiştir");
    expect(button.classList.contains("header-toggle")).toBe(true);
    expect(button.getAttribute("type")).toBe("button");
  });
});
