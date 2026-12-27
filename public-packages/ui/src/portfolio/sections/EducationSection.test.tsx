// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { EducationsSection } from "./EducationSection";
import { SkillSection } from "./SkillSection";

const education = {
  degree: "BA",
  description: "Studied service design.",
  fieldOfStudy: "Design",
  finishedAt: "2019-06-01",
  id: "school",
  institution: "Northline College",
  institutionLink: "https://example.com",
  startedAt: "2015-09-01",
};

describe("EducationsSection", () => {
  afterEach(cleanup);

  it("keeps the portfolio anchor and reveals each institution independently", () => {
    render(
      <EducationsSection
        educations={[
          education,
          {
            ...education,
            description: null,
            id: "second",
            institution: "West College",
            institutionLink: "",
          },
        ]}
      />,
    );
    const section = screen.getByRole("region", { name: /Education & Credentials/ });
    expect(section.id).toBe("educations");
    expect(section.dataset.sectionWidth).toBe("contained");
    expect(section.getAttribute("aria-labelledby")).toBe("educations-heading");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByText("Academic Background and Achievements")).toBeTruthy();
    const toggle = screen.getByRole("button", { name: education.institution });
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { expanded: false, name: "West College" })).toBeTruthy();
    expect(screen.getByText(education.description)).toBeTruthy();
    const link = screen.getByRole("link", { name: "Visit institution" });
    expect(link.getAttribute("href")).toBe(education.institutionLink);
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    fireEvent.keyDown(toggle, { key: "Escape" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
    fireEvent.click(screen.getByRole("button", { name: "West College" }));
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("keeps the Skills and Education landmarks distinct on one page", () => {
    render(
      <>
        <EducationsSection educations={[education]} />
        <SkillSection skills={{ design: [{ id: "research", name: "Research" }] }} />
      </>,
    );
    expect(screen.getByRole("region", { name: "Skills" }).id).toBe("skills");
    expect(screen.getByRole("region", { name: /Education & Credentials/ }).id).toBe("educations");
  });

  it("omits the heading and list when there are no schools", () => {
    const { container } = render(<EducationsSection educations={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("keeps localized degree, dates and link text for ongoing study", () => {
    render(<EducationsSection educations={[{ ...education, finishedAt: null }]} language="tr" />);
    expect(screen.getByText("BA alanında Design").closest("[inert]")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: education.institution }));
    expect(screen.getByText(/2015 - Devam ediyor/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Kurumu ziyaret et" })).toBeTruthy();
  });
});
