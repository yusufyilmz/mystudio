// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "../locale";
import { PageState } from "./PageState";

describe("PageState", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it.each([
    ["loading", "page", "md", "ghost"],
    ["load-error", "page", "md", "elevated"],
    ["not-found", "page", "lg", "ghost"],
    ["unavailable", "page", "md", "glass"],
    ["offline", "inline", "sm", "subtle"],
    ["no-access", "page", "md", "elevated"],
    ["session-expired", "page", "md", "glass"],
    ["no-results", "inline", "sm", "ghost"],
  ] as const)("supplies complete %s defaults", (variant, layout, headingSize, type) => {
    render(<PageState variant={variant} />);
    const section = screen.getByRole("region");
    expect(section.dataset.pageState).toBe(layout);
    expect(section.dataset.variant).toBe(variant);
    const heading = screen.getByRole("heading", { level: layout === "page" ? 1 : 3 });
    expect(heading.textContent).toBeTruthy();
    expect(heading.dataset.headingSize).toBe(headingSize);
    expect(screen.getByRole("article").dataset.type).toBe(type);
    if (layout === "page" && variant !== "loading") {
      expect(screen.getByRole("button", { name: "Go Back" })).toBeTruthy();
      expect(screen.getByRole("link", { name: "Go Home" }).getAttribute("href")).toBe("/");
    } else {
      expect(screen.queryByRole("button")).toBeNull();
      expect(screen.queryByRole("link")).toBeNull();
    }
  });

  it("uses browser history and a localized home link outside the live region", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    render(
      <LocaleProvider
        locale="tr"
        messages={{ ui: { pageState: { goBack: "Geri dön", goHome: "Ana sayfa" } } }}
      >
        <PageState defaultActions={{ homeHref: "/tr" }} layout="standalone" variant="not-found" />
      </LocaleProvider>,
    );
    const button = screen.getByRole("button", { name: "Geri dön" });
    fireEvent.click(button);
    expect(back).toHaveBeenCalledOnce();
    expect(screen.getByRole("status").contains(button)).toBe(false);
    expect(screen.getByRole("link", { name: "Ana sayfa" }).getAttribute("href")).toBe("/tr");
  });

  it("uses app handlers instead of history and the default link", () => {
    const onBack = vi.fn();
    const onHome = vi.fn();
    render(<PageState defaultActions={{ onBack, onHome }} variant="load-error" />);
    fireEvent.click(screen.getByRole("button", { name: "Go Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Go Home" }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(onHome).toHaveBeenCalledOnce();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("keeps the home and sign-in destinations supplied by the app", () => {
    render(
      <PageState
        defaultActions={{
          homeHref: "https://studio.example/tr",
          labels: { signIn: "Owner sign in" },
          signInHref: "https://studio.example/login",
        }}
        variant="unavailable"
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(
      screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Go Home", "https://studio.example/tr"],
      ["Owner sign in", "https://studio.example/login"],
    ]);
  });

  it("omits recovery controls for local layouts, empty results and explicit opt-outs", () => {
    render(
      <>
        <PageState layout="panel" variant="not-found" />
        <PageState layout="stack" variant="no-access" />
        <PageState layout="page" variant="no-results" />
        <PageState actions={null} variant="unavailable" />
        <PageState defaultActions={false} variant="load-error" />
        <PageState loading variant="not-found" />
      </>,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("allows translated defaults and individual overrides, including removing the icon", () => {
    render(
      <LocaleProvider
        locale="tr"
        messages={{
          ui: {
            pageState: { notFoundDescription: "Önceki sayfaya dön.", notFoundTitle: "Bulunamadı" },
          },
        }}
      >
        <PageState
          effect="aurora"
          icon={null}
          layout="panel"
          title="Özel başlık"
          type="outline"
          variant="not-found"
        />
      </LocaleProvider>,
    );
    const region = screen.getByRole("region", { name: "Özel başlık" });
    expect(region.querySelector("svg")).toBeNull();
    expect(screen.getByText("Önceki sayfaya dön.")).toBeTruthy();
    expect(screen.getByText("404")).toBeTruthy();
    expect(screen.getByRole("article").dataset.type).toBe("outline");
    expect(screen.getByRole("article").dataset.effect).toBe("aurora");
    expect(screen.getByRole("heading", { level: 3 }).dataset.headingSize).toBe("sm");
  });

  it.each([
    ["load-error", "alert"],
    ["not-found", "status"],
    ["unavailable", "alert"],
    ["offline", "status"],
    ["no-results", "status"],
    ["no-access", "status"],
    ["session-expired", "status"],
  ] as const)("announces %s and keeps actions outside the live message", (variant, role) => {
    const retry = vi.fn();
    render(
      <PageState
        actions={
          <button onClick={retry} type="button">
            Retry
          </button>
        }
        description="Check the connection."
        layout="page"
        title="Activity"
        variant={variant}
      />,
    );
    const heading = screen.getByRole("heading", { level: 1 });
    const message = screen.getByRole(role);
    expect(message.textContent).toContain("Check the connection.");
    expect(message.contains(heading)).toBe(true);
    expect(screen.getByRole("region", { name: "Activity" }).dataset.pageState).toBe("page");
    expect(screen.queryByRole("main")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    const button = screen.getByRole("button");
    expect(message.contains(button)).toBe(false);
    fireEvent.click(button);
    expect(retry).toHaveBeenCalledOnce();
  });

  it("keeps the translated loading status outside the busy card skeleton", () => {
    const { container } = render(
      <LocaleProvider
        locale="tr"
        messages={{
          ui: { pageState: { loadingDescription: "Lütfen bekleyin.", loadingTitle: "Yükleniyor" } },
        }}
      >
        <PageState actions={<button type="button">Retry</button>} variant="loading" />
      </LocaleProvider>,
    );
    expect(screen.getByRole("article").dataset.loading).toBe("true");
    const status = screen.getByRole("status");
    expect(status.contains(screen.getByRole("heading", { level: 1, name: "Yükleniyor" }))).toBe(
      true,
    );
    expect(status.textContent).toContain("Lütfen bekleyin.");
    expect(screen.getByRole("status").closest("[aria-busy=true]")).toBeNull();
    expect(
      container.querySelectorAll('[aria-busy=true] [data-slot="skeleton"]').length,
    ).toBeGreaterThan(0);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("labels each local state separately and accepts heading, icon and slot overrides", () => {
    render(
      <>
        <PageState layout="panel" title="No items" variant="no-results" />
        <PageState
          data-slot="recovery-state"
          icon={<span>!</span>}
          layout="inline"
          level={2}
          title="Offline"
          variant="offline"
        />
      </>,
    );
    const first = screen.getByRole("heading", { level: 3 });
    const second = screen.getByRole("heading", { level: 2 });
    expect(first.id).not.toBe(second.id);
    expect(screen.getByRole("region", { name: "Offline" }).dataset.slot).toBe("recovery-state");
    expect(screen.getByText("!").closest("[aria-hidden=true]")).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  });
});
