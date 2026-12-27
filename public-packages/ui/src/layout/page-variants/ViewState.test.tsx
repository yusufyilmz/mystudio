// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ViewState } from "./ViewState";

describe("ViewState", () => {
  afterEach(cleanup);

  it("uses a static Card and a named PageHeading with caller-supplied content", () => {
    render(
      <ViewState
        effect="aurora"
        eyebrow="404"
        headingRole="cinematic"
        level={2}
        textEffect="glint"
        title="Page not found"
        type="glass"
      />,
    );
    const section = screen.getByRole("region", { name: "Page not found" });
    const heading = screen.getByRole("heading", { level: 2 });
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(heading.closest("header")?.dataset.pageHeading).toBe("cinematic");
    expect(heading.dataset.textEffect).toBe("glint");
    const card = screen.getByRole("article");
    expect(card.dataset.interaction).toBe("static");
    expect(card.dataset.type).toBe("glass");
    expect(card.dataset.effect).toBe("aurora");
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("stacks a compact empty message with a decorative icon and an optional action", () => {
    render(
      <ViewState
        actions={<button type="button">Add project</button>}
        description="Add one to start."
        icon={<span>+</span>}
        layout="stack"
        title="No projects yet"
        type="ghost"
      />,
    );
    const heading = screen.getByRole("heading", { level: 3, name: "No projects yet" });
    expect(heading.closest("header")?.dataset.pageHeading).toBe("compact");
    expect(screen.getByText("+").closest('[aria-hidden="true"]')).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add project" })).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("keeps the heading visible while Card loads and restores the actions when ready", () => {
    const state = (loading: boolean) => (
      <ViewState
        actions={<button type="button">Add</button>}
        layout="stack"
        loading={loading}
        title="Projects"
      />
    );
    const { rerender } = render(state(true));
    const region = screen.getByRole("region", { name: "Projects" });
    expect(screen.getByRole("status").contains(screen.getByRole("heading", { level: 3 }))).toBe(
      true,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(region.querySelector('[data-slot="skeleton"]')).toBeTruthy();
    rerender(state(false));
    expect(region.querySelector('[data-slot="skeleton"]')).toBeNull();
    expect(screen.getByRole("button")).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("keeps local messages compact and actions outside the announcement", () => {
    render(
      <ViewState
        actions={<button type="button">Retry</button>}
        announcement="status"
        layout="inline"
        title="Saved locally"
      />,
    );
    const heading = screen.getByRole("heading", { level: 3 });
    expect(heading.closest("header")?.dataset.pageHeading).toBe("compact");
    expect(screen.getByRole("status").contains(screen.getByRole("button"))).toBe(false);
  });
});
