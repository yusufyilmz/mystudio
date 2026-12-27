// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SectionHeading } from "./SectionHeading";

describe("SectionHeading", () => {
  afterEach(cleanup);

  it("pins the whole heading on wider screens only when requested", () => {
    const props = {
      description: "Selected projects",
      id: "work",
      level: 2,
      title: "Work",
    } as const;
    const { rerender } = render(<SectionHeading {...props} />);
    const frame = screen.getByRole("heading").closest("[data-heading-layout]");
    expect(frame?.classList.contains("md:sticky")).toBe(false);
    rerender(<SectionHeading {...props} sticky />);
    expect(frame?.classList.contains("md:sticky")).toBe(true);
    expect(frame?.contains(screen.getByText("Selected projects"))).toBe(true);
  });

  it("places actions after the heading", () => {
    render(
      <SectionHeading
        actions={<a href="/projects">All projects</a>}
        id="work"
        level={2}
        title="Selected work"
      />,
    );
    const heading = screen.getByRole("heading", { name: "Selected work" });
    const action = screen.getByRole("link", { name: "All projects" });
    expect(heading.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("renders no empty action group when actions are omitted", () => {
    const { container } = render(<SectionHeading id="work" level={2} title="Work" />);
    expect(container.querySelector("[data-action-layout]")).toBeNull();
  });

  it.each([undefined, "inline", "compact"] as const)(
    "keeps %s actions independent of the heading layout",
    (actionLayout) => {
      render(
        <SectionHeading
          actionLayout={actionLayout}
          actions={<button type="button">Filter</button>}
          id="work"
          layout="responsive"
          level={2}
          title="Work"
        />,
      );
      const action = screen.getByRole("button", { name: "Filter" });
      expect(action.parentElement?.dataset.actionLayout).toBe(actionLayout ?? "stacked");
      expect(action.closest("[data-heading-layout]")?.getAttribute("data-heading-layout")).toBe(
        "responsive",
      );
    },
  );

  it("defaults to medium", () => {
    render(<SectionHeading id="work" level={2} title="Selected work" />);
    expect(screen.getByRole("heading", { level: 2 }).dataset.headingSize).toBe("md");
  });

  it.each(["sm", "md", "lg"] as const)("keeps level independent of size %s", (size) => {
    render(<SectionHeading id="work" level={3} size={size} title="Selected work" />);
    const heading = screen.getByRole("heading", { level: 3 });
    expect(heading.dataset.headingSize).toBe(size);
    expect(heading.hasAttribute("data-heading-variant")).toBe(false);
  });

  it("shows a statistic alongside a responsive heading of any size", () => {
    render(
      <SectionHeading
        id="work"
        layout="responsive"
        level={2}
        size="sm"
        stat={{ label: "Projects", value: "12" }}
        title="Selected work"
      />,
    );
    expect(screen.getByText("12")).toBeTruthy();
    expect(screen.getByText("Projects")).toBeTruthy();
  });

  it("animates the whole title, or only the accent line when there is one", () => {
    const { rerender } = render(
      <SectionHeading id="work" level={2} textEffect="gradient" title="Selected work" />,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.getAttribute("data-text-effect")).toBe("gradient");
    expect(heading.getAttribute("data-effect-allow-continuous")).toBe("1");

    rerender(
      <SectionHeading
        accent="this year"
        id="work"
        level={2}
        textEffect="gradient"
        title="Selected work"
      />,
    );
    expect(heading.hasAttribute("data-text-effect")).toBe(false);
    expect(screen.getByText("this year").getAttribute("data-text-effect")).toBe("gradient");
  });

  it("keeps the gradient accent in the heading on its own line", () => {
    render(
      <SectionHeading
        accent="in one place"
        description="Build and publish."
        eyebrow="Studio"
        id="work"
        level={2}
        size="lg"
        title="Your work"
      />,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.id).toBe("work");
    expect(screen.getByText("in one place").classList.contains("block")).toBe(true);
    expect(screen.getByText("in one place").classList.contains("bg-clip-text")).toBe(true);
    expect(heading.querySelector("span")?.textContent).toBe("in one place");
    expect(screen.getByText("Build and publish.").tagName).toBe("P");
  });
});
