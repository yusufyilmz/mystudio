// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@internal/config/i18n";
import { ThemePreviewProvider } from "@mystudio/ui/preview-theme";

import { HomeLibrarySection } from "./HomeLibrarySection";

describe("HomeLibrarySection", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it.each(["en", "tr"] as const)("keeps the gallery before two static cards in %s", (locale) => {
    const { cards, title1 } = getMessages(locale).home.homeLibrarySection;
    render(
      <HomeLibrarySection
        action={{ href: "/studio", label: "Studio", signedIn: true }}
        locale={locale}
      >
        <p>Gallery</p>
      </HomeLibrarySection>,
    );
    const section = screen.getByRole("region");
    expect(section.getAttribute("id")).toBe("section-library");
    expect(within(section).getByRole("heading", { level: 2 }).textContent).toContain(title1);
    const gallery = within(section).getByText("Gallery");
    const panels = section.querySelectorAll<HTMLElement>('[data-slot="card"]');
    expect(panels).toHaveLength(2);
    expect(panels[0]?.textContent).toContain(cards.cvImport.title);
    expect(panels[1]?.textContent).toContain(cards.templates.title);
    expect(panels[0]?.dataset).toMatchObject({
      borderEffect: "beam",
      effect: "spotlight",
      material: "frosted",
    });
    expect(panels[1]?.dataset).toMatchObject({
      borderEffect: "gradient",
      effect: "mesh",
      material: "iridescent",
    });
    for (const panel of panels) {
      expect(gallery.compareDocumentPosition(panel)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
      expect(panel.dataset.interaction).toBe("static");
      expect(within(panel).getByRole("link").getAttribute("href")).toBe("/studio");
    }
  });

  it("waits for the library to approach the viewport before mounting the picker", async () => {
    let enter: (() => void) | undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          enter = () => callback([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    render(
      <HomeLibrarySection
        action={{ href: "/login", label: "Start", signedIn: false }}
        locale="en"
      />,
    );
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(enter).toBeDefined();
    act(() => enter?.());
    expect(await screen.findByRole("searchbox", {}, { timeout: 10000 })).toBeTruthy();
    expect(disconnect).toHaveBeenCalled();
  });

  it("passes the Turkish search labels and keeps the selected section while filtering", async () => {
    render(
      <ThemePreviewProvider>
        <HomeLibrarySection
          action={{ href: "/login", label: "Giriş", signedIn: false }}
          locale="tr"
        />
      </ThemePreviewProvider>,
    );
    const search = await screen.findByRole(
      "searchbox",
      { name: "Bölüm örneklerini filtrele" },
      { timeout: 10000 },
    );
    fireEvent.change(search, { target: { value: "nonexistent" } });
    expect(screen.getByText("Aramanızla eşleşen örnek yok.")).toBeTruthy();
    expect(screen.getByRole("region", { name: /bölüm örneği$/ })).toBeTruthy();
  });
});
