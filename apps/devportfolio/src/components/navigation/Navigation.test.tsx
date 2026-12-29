// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ThemeProvider } from "@mystudio/ui/theme/providers";

import { themeStore } from "@/stores/theme/theme-store";

import { Navigation } from "./Navigation";

describe("Navigation", () => {
  afterEach(() => {
    cleanup();
    themeStore.setState({ activeMode: null, themePreferences: {} });
  });

  it.each([
    ["en", "/", "Examples", "#examples", "Sign in", "/login"],
    ["tr", "/tr", "Örnekler", "#examples", "Giriş yap", "/login?lang=tr"],
    ["tr", "/examples/maya-chen", "Örnekler", "/tr#examples", "Giriş yap", "/login?lang=tr"],
  ] as const)("routes %s navigation from %s", (locale, pathname, examples, href, signIn, login) => {
    render(<Navigation locale={locale} pathname={pathname} />);
    expect(screen.getByRole("link", { name: examples }).getAttribute("href")).toBe(href);
    expect(screen.getByRole("link", { name: signIn }).getAttribute("href")).toBe(login);
  });

  it("keeps the same header on the login screen without a second sign-in link", () => {
    const { rerender } = render(<Navigation locale="en" pathname="/" />);
    const header = screen.getByRole("banner");
    rerender(<Navigation locale="en" pathname="/login" />);
    expect(screen.getByRole("banner")).toBe(header);
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
    expect(screen.getByRole("link", { name: "Examples" }).getAttribute("href")).toBe("/#examples");
  });

  it("applies the alternate theme via keyboard and keeps it for the next page", async () => {
    render(
      <ThemeProvider accent="cyan" defaultMode="dark" defaultTheme="platform" store={themeStore}>
        <Navigation locale="tr" />
      </ThemeProvider>,
    );
    const trigger = screen.getByRole("button", { name: "Tema seç" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    const paper = await screen.findByRole("menuitemradio", { name: "Kâğıt" });
    fireEvent.keyDown(paper, { key: "Enter" });
    expect(document.documentElement.dataset.theme).toBe("paper");
    expect(document.documentElement.dataset.mode).toBe("light");
    expect(document.cookie).toContain("mvp-theme=paper");
    expect(document.cookie).toContain("mvp-mode=light");
  });
});
