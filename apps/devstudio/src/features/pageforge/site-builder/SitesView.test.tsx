// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SiteSettings } from "@internal/pageforge/site-builder";

import { legacySiteDestination } from "./LegacySiteHash";
import { SiteBuilder, SitesView } from "./SitesView";

const settings = {
  homePageId: "home",
  navigation: ["home"],
  schemaVersion: 1 as const,
  theme: "system" as const,
  title: "Olive Kitchen",
};
const action = async () => {};
const refresh = vi.hoisted(() => vi.fn());
vi.mock(import("next/navigation"), async (original) => ({
  ...(await original()),
  useRouter: vi.fn().mockReturnValue({ refresh }),
}));

const saveTheme = vi.fn().mockResolvedValue("saved");
function openSite() {
  render(
    <SiteBuilder
      addTemplate={action}
      archived={[]}
      livePages={[{ changed: true, id: "home", path: "", title: "Welcome" }]}
      manage={action}
      pages={[
        { id: "home", slug: "home", title: "Welcome" },
        { id: "menu", slug: "menu", title: "Menu" },
      ]}
      restore={action}
      saveTheme={saveTheme}
      site={{ handle: null, id: "olive", settings }}
    />,
  );
}
describe("Site Builder", () => {
  afterEach(cleanup);
  it("keeps creation usable and preserves the form when retrying the list", () => {
    render(<SitesView createSite={action} sites={null} usage={null} />);

    expect(screen.getByRole("heading", { level: 1, name: "Site Builder" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Your sites" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("We couldn’t load your sites");
    expect(screen.queryByText("Your sites will appear here after you create one.")).toBeNull();
    fireEvent.change(screen.getByRole("textbox", { name: "Site name" }), {
      target: { value: "Olive Kitchen" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(refresh).toHaveBeenCalledOnce();
    expect(screen.getByDisplayValue("Olive Kitchen")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Create site" })).toBeTruthy();
  });

  it("shows a quiet, unfiltered empty state below the list heading", () => {
    render(<SitesView createSite={action} sites={[]} usage={null} />);

    expect(screen.getByRole("heading", { level: 2, name: "Your sites" })).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Your sites will appear here after you create one.",
      }),
    ).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("supports private creation and differentiates two similarly named sites by release and ID", () => {
    render(
      <SitesView
        createSite={action}
        sites={[
          { handle: "olive", id: "one", published: false, settings },
          { handle: "olive-two", id: "two", published: true, settings },
        ]}
        usage={null}
      />,
    );
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Site handle" }).required).toBe(
      false,
    );
    const rows = screen.getAllByRole("link", { name: "Open site · Olive Kitchen" });
    expect(rows.map((link) => link.getAttribute("href"))).toEqual([
      "/studio/sites/one",
      "/studio/sites/two",
    ]);
    expect(rows[0]?.closest("li")?.textContent).toContain("Private draft");
    expect(rows[1]?.closest("li")?.textContent).toContain("Published");
  });
  it("opens each page in its own builder and keeps site actions separate", () => {
    openSite();
    for (const [name, id] of [
      ["Welcome", "home"],
      ["Menu", "menu"],
    ] as const) {
      const link = screen.getByRole("link", { name });
      const thumbnail = screen.getByTitle(`Saved draft of ${name}`);
      expect(thumbnail.getAttribute("sandbox")).toBe("allow-scripts");
      expect(thumbnail.getAttribute("src")).toBe(`/studio/sites/olive/pages/${id}/preview`);
      expect(thumbnail.closest("[inert]")).toBeTruthy();
      expect(thumbnail.closest("li")).toBe(link.closest("li"));
      expect(link.getAttribute("href")).toBe(`/studio/sites/olive/pages/${id}`);
    }
    expect(screen.getByRole("link", { name: "Create page" }).getAttribute("href")).toBe(
      "/studio/sites/olive/pages/new",
    );
    expect(screen.getByRole("link", { name: "Review publication" }).getAttribute("href")).toBe(
      "/studio/sites/olive/release",
    );
  });

  it("shows page release state by ID", () => {
    openSite();
    expect(screen.getByRole("link", { name: "Welcome" }).closest("li")?.textContent).toContain(
      "Live · Unpublished edits",
    );
    expect(screen.getByRole("link", { name: "Menu" }).closest("li")?.textContent).toContain(
      "Draft only",
    );
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    expect(screen.getByRole("link", { name: "Site settings" }).getAttribute("href")).toBe(
      "/studio/sites/olive/settings",
    );
    expect(screen.getByRole("link", { name: "Site images and videos" }).getAttribute("href")).toBe(
      "/studio/sites/olive/images",
    );
  });
  it("switches page options without navigating", () => {
    openSite();
    fireEvent.click(screen.getByRole("button", { name: "Page options for Menu" }));
    fireEvent.click(screen.getByText("Rename"));
    const rename = screen.getByRole("form", { name: "Rename page" });
    expect(within(rename).getByDisplayValue("Menu")).toBeTruthy();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("complementary")).toBeNull();
  });
  it("keeps theme fields out of ordered navigation saves", () => {
    render(
      <SiteSettings
        claimHandle={action}
        pages={[
          { id: "home", slug: "home", title: "Welcome" },
          { id: "menu", slug: "menu", title: "Menu" },
        ]}
        save={action}
        settingsSaved
        site={{ handle: null, id: "olive", settings }}
        usage={null}
      />,
    );
    expect(screen.getByText("Site settings saved.")).toBeTruthy();
    fireEvent.click(screen.getByRole("switch", { name: "Show Menu in navigation" }));
    fireEvent.click(screen.getByRole("button", { name: "Move Menu up" }));
    const form = screen.getByRole("button", { name: "Save site settings" }).closest("form");
    if (!form) throw new Error("Missing settings form");
    const values = new FormData(form);
    expect(values.has("theme")).toBe(false);
    expect(values.has("appearance")).toBe(false);
    expect(values.get("navigation")).toBe("menu,home");
  });
  it("saves the chosen mode independently of settings", async () => {
    openSite();
    fireEvent.click(screen.getByRole("button", { name: "Theme" }));
    fireEvent.click(screen.getByRole("button", { name: "Mode: dark" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply to draft" }));
    expect(await screen.findByText("Site theme saved to draft.")).toBeTruthy();
    expect(saveTheme).toHaveBeenLastCalledWith({ mode: "system" }, { mode: "dark" });
  });
  it("previews and saves site defaults on every page", async () => {
    openSite();
    const frame = screen.getByTitle<HTMLIFrameElement>("Saved draft of Welcome");
    const port = { close: vi.fn(), postMessage: vi.fn() };
    const connect = (source: Window | null) =>
      fireEvent(
        window,
        new MessageEvent("message", {
          data: "pageforge:thumbnail",
          origin: "null",
          ports: [port as unknown as MessagePort],
          source,
        }),
      );
    connect(window);
    expect(port.postMessage).not.toHaveBeenCalled();
    connect(frame.contentWindow);
    fireEvent.click(screen.getByRole("button", { name: "Font" }));
    fireEvent.click(screen.getByRole("button", { name: "Font: Editorial Serif" }));
    expect(port.postMessage).toHaveBeenLastCalledWith(expect.objectContaining({ font: "serif" }));
    for (const preview of screen.getAllByTitle(/Saved draft of/)) {
      expect(JSON.parse(preview.getAttribute("data-site-appearance") ?? "null")).toMatchObject({
        font: "serif",
      });
    }
    fireEvent.click(screen.getByRole("button", { name: "Apply to draft" }));
    await screen.findByText("Site theme saved to draft.");
    expect(saveTheme).toHaveBeenCalledWith(
      { mode: "system" },
      expect.objectContaining({ font: "serif" }),
    );
  });
  it("keeps old hash links and their query strings", () => {
    for (const hash of ["#settings", "#public-handle", "#images"]) {
      expect(legacySiteDestination("olive", { hash, search: "?editor=simple" })).toBe(
        "/studio/sites/olive/" +
          (hash === "#images" ? "images?editor=simple" : `settings?editor=simple${hash}`),
      );
    }
  });
});
