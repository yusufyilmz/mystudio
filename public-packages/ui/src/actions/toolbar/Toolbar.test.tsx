// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Toolbar, ToolbarItem } from "./index";

describe("Toolbar", () => {
  afterEach(cleanup);

  it("places named icon actions beside the label and above the optional navigation", () => {
    const save = vi.fn();
    const select = vi.fn();
    const { container } = render(
      <Toolbar
        actions={[
          { icon: <svg />, id: "save", label: "Save changes", onClick: save },
          { disabled: true, icon: <svg />, id: "remove", label: "Remove", onClick: save },
        ]}
        icon={<svg data-testid="draft" />}
        label="Olive Kitchen"
        separator
        tabs={[
          { current: true, id: "one", label: "Home" },
          { id: "two", label: "Menu", onClick: select },
        ]}
        tabsLabel="Pages"
      />,
    );
    const action = screen.getByRole("button", { name: "Save changes" });
    const nav = screen.getByRole("navigation", { name: "Pages" });
    const row = screen.getByText("Olive Kitchen").parentElement?.parentElement;
    expect(row?.contains(screen.getByTestId("draft"))).toBe(true);
    expect(row?.contains(action)).toBe(true);
    expect(action.querySelector("svg")).toBeTruthy();
    expect(action.textContent).toBe("");
    expect(row?.nextElementSibling).toBe(container.querySelector("hr"));
    expect(nav.previousElementSibling?.tagName).toBe("HR");
    const home = screen.getByRole("button", { current: "page", name: "Home" });
    expect(home.dataset.slot).toBe("menu-item");
    expect(home.hasAttribute("disabled")).toBe(true);
    fireEvent.click(action);
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(save).toHaveBeenCalledOnce();
    expect(select).toHaveBeenCalledOnce();
  });

  it("supports either left item alone and never draws a divider without both rows", () => {
    const tabs = [{ id: "site", label: "Site" }];
    const { container, rerender } = render(<Toolbar label="Draft" separator tabs={[]} />);
    expect(screen.getByText("Draft")).toBeTruthy();
    expect(container.querySelector("hr, nav")).toBeNull();
    rerender(<Toolbar aria-label="Draft" icon={<svg />} tabs={tabs} />);
    expect(screen.getByRole("group", { name: "Draft" }).querySelector("svg")).toBeTruthy();
    expect(screen.getByRole("navigation")).toBeTruthy();
    expect(container.querySelector("hr")).toBeNull();
    rerender(<Toolbar separator tabs={tabs} />);
    expect(container.querySelector("hr")).toBeNull();
  });

  it("keeps controls in the ordinary tab order inside a named group", () => {
    render(
      <Toolbar aria-label="Page actions">
        <button type="button">Preview</button>
        <ToolbarItem href="/pages">All pages</ToolbarItem>
      </Toolbar>,
    );

    const group = screen.getByRole("group", { name: "Page actions" });
    expect(group.dataset.variant).toBe("default");
    expect([...group.children].map((child) => child.textContent)).toEqual(["Preview", "All pages"]);
    expect(screen.getByRole("button", { name: "Preview" }).tabIndex).toBe(0);
    const link = screen.getByRole("link", { name: "All pages" });
    expect(link.tabIndex).toBe(0);
    expect(link.dataset.slot).toBe("menu-item");
    expect(link.getAttribute("href")).toBe("/pages");
  });

  it("provides both presets with distinct page and preview selections", () => {
    const { container } = render(
      <>
        <Toolbar onHome={() => {}} pageName="Site" variant="editor" />
        <Toolbar
          appearance="light"
          device="phone"
          onAppearanceChange={() => {}}
          onDeviceChange={() => {}}
          variant="preview"
        />
      </>,
    );
    expect(
      [...container.querySelectorAll('[data-slot="toolbar"]')].map((el) =>
        el.getAttribute("data-variant"),
      ),
    ).toEqual(["editor", "preview"]);
    const home = screen.getByRole("button", { current: "page", name: "Home" });
    const phone = screen.getByRole("button", { name: "Phone", pressed: true });
    expect(home.dataset.slot).toBe("menu-item");
    expect(phone.dataset.slot).toBe("menu-item");
    expect(phone.hasAttribute("aria-current")).toBe(false);
  });
});

describe("Toolbar · editor", () => {
  afterEach(cleanup);

  it("announces the save state in a live status region", () => {
    render(<Toolbar onSave={() => {}} pageName="Olive Kitchen" status="saving" variant="editor" />);
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("Saving…");
    expect(screen.getByRole("button", { name: "Save page" }).hasAttribute("disabled")).toBe(true);
  });

  it.each([
    ["draft", "Draft"],
    ["unsaved", "Unsaved changes"],
    ["saving", "Saving…"],
    ["saved", "All changes saved"],
    ["failed", "Save failed"],
    ["stale", "Newer revision"],
  ] as const)("shows an icon and announces %s", (status, label) => {
    render(<Toolbar pageName="Home" status={status} variant="editor" />);
    const indicator = screen.getByRole("status");
    expect(indicator.title).toBe(label);
    expect(indicator.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(indicator.querySelector(".sr-only")?.textContent).toBe(label);
  });

  it("keeps the compact saving label in the accessible name", () => {
    render(<Toolbar pageName="Home" size="compact" status="saving" variant="editor" />);
    expect(screen.getByRole("button", { name: "Saving…" }).hasAttribute("disabled")).toBe(true);
  });

  it("offers a retry after a failed save", () => {
    const onSave = vi.fn();
    render(<Toolbar onSave={onSave} pageName="Home" status="failed" variant="editor" />);
    fireEvent.click(screen.getByRole("button", { name: "Retry save" }));
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("disables Save when nothing is saveable and marks the current page", () => {
    render(
      <Toolbar
        onHome={() => {}}
        onSave={() => {}}
        pageName="Home"
        status="saved"
        variant="editor"
      />,
    );
    expect(screen.getByRole("button", { name: "Save page" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "Home" }).getAttribute("aria-current")).toBe("page");
  });

  it("hides the page row when showPages is false", () => {
    render(<Toolbar pageName="Home" showPages={false} variant="editor" />);
    expect(screen.queryByRole("navigation", { name: "Pages" })).toBeNull();
    expect(screen.getByRole("button", { name: "Preview" })).toBeTruthy();
  });

  it("disables actions that have no handler", () => {
    render(<Toolbar pageName="Home" variant="editor" />);
    expect(screen.getByRole("button", { name: "Preview" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "Add page" }).hasAttribute("disabled")).toBe(true);
  });

  it("keeps room for the page name when forced wide", () => {
    render(<Toolbar pageName="Olive Kitchen" size="wide" variant="editor" />);
    const name = screen.getByText("Olive Kitchen");
    expect(name.parentElement?.className).toContain("min-w-40");
    expect(name.parentElement?.parentElement?.className).toContain("flex-wrap");
  });

  it("places the compact save controls alongside the document status, before page navigation", () => {
    const pageName = "Ressources et paramètres de publication du site";
    render(
      <Toolbar
        onSave={() => {}}
        pageName={pageName}
        size="compact"
        status="unsaved"
        variant="editor"
      />,
    );
    const save = screen.getByRole("button", { name: "Save page" });
    const status = screen.getByRole("status");
    const pages = screen.getByRole("navigation", { name: "Pages" });

    expect(status.textContent).toContain("Unsaved changes");
    const controlsRow = status.parentElement?.parentElement;
    expect(controlsRow?.contains(save)).toBe(true);
    expect(controlsRow?.contains(pages)).toBe(false);
    expect(controlsRow?.contains(screen.getByText(pageName))).toBe(true);
    expect(
      screen.getByText(pageName).compareDocumentPosition(status) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(save.compareDocumentPosition(pages) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("puts icon actions before the host's page list", () => {
    const onAddPage = vi.fn();
    const onSave = vi.fn();
    const onPreview = vi.fn();
    const onSelect = vi.fn();
    render(
      <Toolbar
        onAddPage={onAddPage}
        onPreview={onPreview}
        onSave={onSave}
        pageName="Studio"
        pages={[
          { id: "one", label: "Page 1", onClick: onSelect },
          { current: true, id: "two", label: "Page 2" },
        ]}
        variant="editor"
      />,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons.slice(0, 3).map((button) => button.getAttribute("aria-label"))).toEqual([
      "Add page",
      "Save page",
      "Preview",
    ]);
    for (const button of buttons.slice(0, 3)) {
      expect(button.querySelector("svg")).toBeTruthy();
      fireEvent.click(button);
    }
    expect(onAddPage).toHaveBeenCalledOnce();
    expect(onSave).toHaveBeenCalledOnce();
    expect(onPreview).toHaveBeenCalledOnce();
    const first = screen.getByRole("button", { name: "Page 1" });
    const second = screen.getByRole("button", { name: "Page 2" });
    for (const page of [first, second]) {
      expect(page.dataset.slot).toBe("menu-item");
      expect(page.hasAttribute("aria-pressed")).toBe(false);
    }
    expect(first.hasAttribute("aria-current")).toBe(false);
    expect(second.hasAttribute("disabled")).toBe(true);
    fireEvent.click(first);
    expect(onSelect).toHaveBeenCalledOnce();
    expect(second.getAttribute("aria-current")).toBe("page");
  });

  it("shows compact preview only when the host supplies it", () => {
    const onPreview = vi.fn();
    const { rerender } = render(
      <Toolbar pageName="Olive Kitchen" size="compact" variant="editor" />,
    );
    expect(screen.queryByRole("button", { name: "Preview" })).toBeNull();

    rerender(
      <Toolbar onPreview={onPreview} pageName="Olive Kitchen" size="compact" variant="editor" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Preview" }));
    expect(onPreview).toHaveBeenCalledOnce();
  });
});

describe("Toolbar · preview", () => {
  afterEach(cleanup);

  it("groups device and appearance choices and marks the current ones as pressed", () => {
    render(
      <Toolbar
        appearance="dark"
        device="phone"
        onAppearanceChange={() => {}}
        onDeviceChange={() => {}}
        variant="preview"
      />,
    );

    expect(screen.getByRole("group", { name: "Preview device" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Website appearance" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Phone" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Dark" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Desktop" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });

  it("reports each choice without changing the other group", () => {
    const onDeviceChange = vi.fn();
    const onAppearanceChange = vi.fn();
    render(
      <Toolbar
        appearance="light"
        device="desktop"
        labels={{ light: "Clair" }}
        onAppearanceChange={onAppearanceChange}
        onDeviceChange={onDeviceChange}
        variant="preview"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Phone" }));
    expect(onDeviceChange).toHaveBeenCalledWith("phone");
    fireEvent.click(screen.getByRole("button", { name: "Clair" }));
    expect(onAppearanceChange).toHaveBeenCalledWith("light");
    expect(onDeviceChange).toHaveBeenCalledTimes(1);
  });

  it("keeps zoom optional and reports it separately from device and appearance", () => {
    const onZoomChange = vi.fn();
    const props = {
      appearance: "light",
      device: "desktop",
      onAppearanceChange: vi.fn(),
      onDeviceChange: vi.fn(),
    } as const;
    const { rerender } = render(<Toolbar variant="preview" {...props} />);
    expect(screen.queryByRole("group", { name: "Canvas zoom" })).toBeNull();
    rerender(<Toolbar variant="preview" {...props} onZoomChange={onZoomChange} zoom="fit" />);
    const choices = screen.getAllByRole("button");
    expect(choices).toHaveLength(7);
    for (const choice of choices) {
      expect(choice.dataset.slot).toBe("menu-item");
      expect(choice.hasAttribute("data-active")).toBe(
        choice.getAttribute("aria-pressed") === "true",
      );
    }
    expect(screen.getByRole("button", { name: "Fit", pressed: true })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "75%" }));
    expect(onZoomChange).toHaveBeenCalledWith("75");
    expect(props.onAppearanceChange).not.toHaveBeenCalled();
    expect(props.onDeviceChange).not.toHaveBeenCalled();
  });

  it("merges caller padding with the preview toolbar's spacing", () => {
    const props = {
      appearance: "light",
      device: "desktop",
      onAppearanceChange: vi.fn(),
      onDeviceChange: vi.fn(),
    } as const;
    const { container, rerender } = render(<Toolbar variant="preview" {...props} />);
    const toolbar = container.querySelector('[data-slot="toolbar"][data-variant="preview"]');
    expect(toolbar?.classList.contains("p-s")).toBe(true);

    rerender(<Toolbar variant="preview" {...props} className="p-0" />);
    expect(toolbar?.classList.contains("p-0")).toBe(true);
    expect(toolbar?.classList.contains("p-s")).toBe(false);
  });
});
