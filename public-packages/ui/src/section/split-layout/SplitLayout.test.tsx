// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { research } from "../SectionViews.fixtures";
import { SectionSplitLayout } from "./index";

describe("SectionSplitLayout", () => {
  afterEach(cleanup);

  it("uses the collection label for the heading and section name", () => {
    render(<SectionSplitLayout {...research} sectionId="work" />);
    const section = screen.getByRole("region", { name: research.label });
    const heading = within(section).getByRole("heading", { level: 2, name: research.label });
    expect(section.tagName).toBe("SECTION");
    expect(section.id).toBe("work");
    expect(section.getAttribute("aria-labelledby")).toBe(heading.id);
    expect(section.dataset.splitLayout).toBe("aside-left");
    const list = within(section).getByRole("list");
    const cards = within(list).getAllByRole("article");
    expect(cards).toHaveLength(research.items.length);
    for (const [index, item] of research.items.entries()) {
      const article = cards[index];
      if (!article) throw new Error(`Missing card for ${item.title}`);
      const card = within(article);
      expect(card.getByRole("heading", { level: 3, name: item.title })).toBeTruthy();
      expect(card.getByText(item.content)).toBeTruthy();
    }
  });

  it.each(["aside-left", "aside-right"] as const)(
    "pins only the %s heading on wide screens",
    (layout) => {
      const { rerender } = render(<SectionSplitLayout {...research} layout={layout} />);
      const heading = screen.getByRole("heading", { level: 2 });
      expect(heading.closest(".md\\:sticky")).toBeNull();
      rerender(<SectionSplitLayout {...research} layout={layout} stickyHeader />);
      expect(heading.closest(".md\\:sticky")).toBeTruthy();
      expect(screen.getByRole("list").closest(".md\\:sticky")).toBeNull();
      rerender(<SectionSplitLayout {...research} layout="stacked" stickyHeader />);
      expect(heading.closest(".md\\:sticky")).toBeNull();
    },
  );

  it("supports a page title without changing the section label", () => {
    render(<SectionSplitLayout {...research} heading={{ level: 1 }} sectionId="legal" />);
    const section = screen.getByRole("region", { name: research.label });
    const title = within(section).getByRole("heading", { level: 1 });
    expect(title.id).toBe("legal-heading");
    expect(section.getAttribute("aria-labelledby")).toBe(title.id);
  });

  it("keeps the right-hand heading first in reading order", () => {
    render(<SectionSplitLayout {...research} layout="aside-right" />);
    const heading = screen.getByRole("heading", { level: 2 });
    const list = screen.getByRole("list");
    expect(heading.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("labels sections independently without requiring section IDs", () => {
    render(
      <>
        <SectionSplitLayout {...research} />
        <SectionSplitLayout {...research} label="Results" layout="stacked" />
      </>,
    );
    const first = screen.getByRole("region", { name: research.label });
    const second = screen.getByRole("region", { name: "Results" });
    expect(first.getAttribute("aria-labelledby")).not.toBe(second.getAttribute("aria-labelledby"));
  });

  it("renders no section for an empty collection", () => {
    const { container } = render(<SectionSplitLayout items={[]} label="Work" />);
    expect(container.firstChild).toBeNull();
  });
});
