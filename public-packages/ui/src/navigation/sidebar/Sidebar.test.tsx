// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NavUser } from "./NavUser";
import { Sidebar } from "./Sidebar";
import { SidebarNavRow } from "./SidebarNavRow";
import { TeamSwitcher } from "./TeamSwitcher";

const toggleLabels = { collapse: "Daralt", expand: "Genişlet" };

describe("Sidebar", () => {
  afterEach(cleanup);

  for (const variant of ["page", "container"] as const) {
    it.each([
      { footer: false, header: false },
      { footer: false, header: true },
      { footer: true, header: false },
      { footer: true, header: true },
    ])(
      `${variant} keeps header=$header footer=$footer through both states`,
      ({ header, footer }) => {
        const notify = vi.fn();
        render(
          <Sidebar
            aria-label="Workspace"
            footer={footer && <NavUser email="ada@example.com" initials="AL" name="Ada" />}
            header={header && <TeamSwitcher logo="S" name="Studio" plan="Enterprise" />}
            onStateChange={notify}
            toggleLabels={toggleLabels}
            variant={variant}
          >
            <SidebarNavRow active href="/account" icon="A" label="Account" />
          </Sidebar>,
        );

        const sidebar = screen.getByRole("complementary");
        const content = sidebar.querySelector('[data-slot="sidebar-content"]');
        expect(sidebar.getAttribute("data-variant")).toBe(variant);
        expect(content?.classList.contains("overflow-y-auto")).toBe(variant === "page");
        const toggle = screen.getByRole("button", { name: "Daralt" });
        const link = screen.getByRole("link", { name: "Account" });
        const profile = screen.queryByRole("button", { name: /Ada/ });
        toggle.focus();
        for (const state of ["icon", "expanded"]) {
          fireEvent.click(toggle);
          const expanded = state === "expanded";
          expect(notify).toHaveBeenLastCalledWith(state);
          expect(sidebar.getAttribute("data-state")).toBe(state);
          expect(sidebar.querySelectorAll("hr")).toHaveLength(Number(header) + Number(footer));
          expect(screen.getByRole("button", { name: expanded ? "Daralt" : "Genişlet" })).toBe(
            toggle,
          );
          expect(toggle.getAttribute("aria-expanded")).toBe(String(expanded));
          expect(document.activeElement).toBe(toggle);
          expect(screen.getByRole("link", { name: "Account" })).toBe(link);
          expect(link.getAttribute("aria-current")).toBe("page");
          expect(link.getAttribute("data-active")).toBe("true");
          expect(screen.queryByRole("button", { name: /Ada/ })).toBe(profile);
          expect(Boolean(screen.queryByText("ada@example.com"))).toBe(footer && expanded);
          expect(Boolean(screen.queryByText("Enterprise"))).toBe(header && expanded);
        }
      },
    );
  }

  it("reports a controlled change and keeps focus when the host updates the rail", () => {
    const onStateChange = vi.fn();
    const props = { "aria-label": "Workspace", onStateChange, toggleLabels };
    const row = <SidebarNavRow href="/home" icon="H" label="Home" />;
    const { rerender } = render(
      <Sidebar {...props} state="icon">
        {row}
      </Sidebar>,
    );
    const toggle = screen.getByRole("button", { name: "Genişlet" });
    fireEvent.click(toggle);
    expect(onStateChange).toHaveBeenCalledWith("expanded");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    const link = screen.getByRole("link");
    link.focus();
    rerender(
      <Sidebar {...props} state="expanded">
        {row}
      </Sidebar>,
    );
    expect(document.activeElement).toBe(link);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
  });

  it("keeps static sidebars free of inactive toggle buttons", () => {
    const { rerender } = render(<Sidebar aria-label="Main">Links</Sidebar>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <Sidebar aria-label="Main" state="icon" toggleLabels={toggleLabels}>
        Links
      </Sidebar>,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("keeps the rail triggers named without displaying full identities", () => {
    render(
      <Sidebar
        aria-label="Workspace"
        footer={<NavUser email="ada@example.com" initials="AL" name="Ada" />}
        header={<TeamSwitcher logo="S" name="Studio" plan="Enterprise" />}
        state="icon"
      >
        <SidebarNavRow href="/home" icon={<span>H</span>} label="Home" />
      </Sidebar>,
    );

    for (const name of ["Studio", "Ada"]) {
      expect(screen.getByRole("button", { name }).textContent).toContain(name);
    }
    expect(screen.queryByText("Enterprise")).toBeNull();
    expect(screen.queryByText("ada@example.com")).toBeNull();
  });

  it("labels the sidebar and keeps row labels for screen readers in the icon rail", () => {
    const { rerender } = render(
      <Sidebar aria-label="Main navigation" state="expanded">
        <SidebarNavRow href="/playground" icon={<span>i</span>} label="Playground" />
      </Sidebar>,
    );

    expect(screen.getByRole("complementary", { name: "Main navigation" })).toBeTruthy();
    expect(screen.getByText("Playground").className).not.toContain("sr-only");

    rerender(
      <Sidebar aria-label="Main navigation" state="icon">
        <SidebarNavRow href="/playground" icon={<span>i</span>} label="Playground" />
      </Sidebar>,
    );

    expect(screen.getByText("Playground").className).toContain("sr-only");
    expect(screen.getByRole("complementary").getAttribute("data-state")).toBe("icon");
  });
});
