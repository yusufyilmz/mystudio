// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SectionWithHeading } from "../../sections/core";

describe("SectionWithHeading", () => {
  afterEach(cleanup);

  it("keeps the frame layout and heading layout independent", () => {
    render(
      <SectionWithHeading
        backgroundEffect="glow"
        className="outer"
        context="composed"
        headingProps={{
          actions: <button type="button">View all</button>,
          className: "inner",
          description: "Research and design",
          id: "work-title",
          layout: "split",
          level: 3,
          size: "lg",
          title: "Work",
        }}
        id="projects"
        layout="featured"
        sectionType="project"
        surface="card"
        width="reading"
      >
        <p>Library catalogue</p>
      </SectionWithHeading>,
    );
    const section = screen.getByRole("region", { name: "Work" });
    expect(section.id).toBe("projects");
    expect(section.classList.contains("outer")).toBe(true);
    expect(section.dataset).toMatchObject({
      sectionContext: "composed",
      sectionEffect: "glow",
      sectionLayout: "featured",
      sectionSurface: "card",
      sectionType: "project",
      sectionWidth: "reading",
    });
    const title = screen.getByRole("heading", { level: 3 });
    expect(title.id).toBe("work-title");
    expect(title.dataset.headingSize).toBe("lg");
    expect(title.closest(".inner")?.getAttribute("data-heading-layout")).toBe("split");
    expect(screen.getByRole("button", { name: "View all" })).toBeTruthy();
    expect(section.querySelector(".section-content")?.textContent).toBe("Library catalogue");
  });

  it("keeps a sticky heading on the card surface while its content scrolls", () => {
    render(
      <SectionWithHeading headingProps={{ sticky: true, title: "Work" }} surface="card">
        <p>Catalogue</p>
      </SectionWithHeading>,
    );
    const heading = screen.getByRole("heading").closest("[data-heading-layout]");
    expect(heading?.classList.contains("md:sticky")).toBe(true);
    expect(heading?.classList.contains("md:bg-inherit")).toBe(true);
    expect(heading?.contains(screen.getByText("Catalogue"))).toBe(false);
  });

  it("shows a decorative rule by default and hides it when disabled or empty", () => {
    const { rerender } = render(
      <SectionWithHeading headingProps={{ title: "Work" }}>
        <p>Catalogue</p>
      </SectionWithHeading>,
    );
    const section = screen.getByRole("region", { name: "Work" });
    const rule = screen.getByText("Catalogue").previousElementSibling;
    expect(rule).toBe(section.querySelector(".section-content > hr:first-child"));
    expect(rule?.getAttribute("aria-hidden")).toBe("true");
    expect(section.children).toHaveLength(2);

    rerender(
      <SectionWithHeading headingProps={{ title: "Work" }} separator={false}>
        <p>Catalogue</p>
      </SectionWithHeading>,
    );
    expect(section.querySelector("hr")).toBeNull();
    rerender(<SectionWithHeading headingProps={{ title: "Work" }} />);
    expect(section.querySelector("hr")).toBeNull();
  });

  it("labels each section with its own h2 even without an anchor", () => {
    render(
      <>
        <SectionWithHeading headingProps={{ title: "Work" }} />
        <SectionWithHeading headingProps={{ title: "Study" }} />
      </>,
    );
    const headings = screen.getAllByRole("heading", { level: 2 });
    expect(new Set(headings.map((title) => title.id)).size).toBe(2);
    for (const title of headings) {
      expect(title.closest("section")?.getAttribute("aria-labelledby")).toBe(title.id);
    }
  });

  it("supports the frame's custom heading and explicit accessible label", () => {
    render(
      <SectionWithHeading heading={<h2 id="heading">Projects</h2>} labelledBy="custom">
        <p id="custom">Selected work</p>
      </SectionWithHeading>,
    );
    expect(screen.getByRole("region", { name: "Selected work" })).toBeTruthy();
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });
});
