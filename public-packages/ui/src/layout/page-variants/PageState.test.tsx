// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "../locale";
import { PageState } from "./PageState";

describe("PageState", () => {
  afterEach(cleanup);

  it.each([
    ["loading", "page", "centered-page", "ghost"],
    ["load-error", "page", "centered-page", "elevated"],
    ["not-found", "page", "cinematic", "ghost"],
    ["unavailable", "page", "centered-page", "glass"],
    ["offline", "inline", "compact", "subtle"],
    ["no-access", "page", "centered-page", "elevated"],
    ["session-expired", "page", "centered-page", "glass"],
    ["no-results", "inline", "compact", "ghost"],
  ] as const)("supplies complete %s defaults", (variant, layout, headingRole, type) => {
    render(<PageState variant={variant} />);
    const section = screen.getByRole("region");
    expect(section.dataset.pageState).toBe(layout);
    expect(section.dataset.variant).toBe(variant);
    const heading = screen.getByRole("heading", { level: layout === "page" ? 1 : 3 });
    expect(heading.textContent).toBeTruthy();
    expect(heading.closest("header")?.dataset.pageHeading).toBe(headingRole);
    expect(screen.getByRole("article").dataset.type).toBe(type);
    expect(screen.queryByRole("button")).toBeNull();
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
    expect(screen.getByRole("heading", { level: 3 }).closest("header")?.dataset.pageHeading).toBe(
      "compact",
    );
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
