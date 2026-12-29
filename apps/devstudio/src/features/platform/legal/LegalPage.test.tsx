// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { getMessages } from "@internal/config/i18n";

import { LegalPage } from "./LegalPage";

describe("LegalPage", () => {
  afterEach(cleanup);

  it.each([
    ["en", "privacy"],
    ["en", "terms"],
    ["tr", "privacy"],
    ["tr", "terms"],
  ] as const)("keeps the %s %s policy in the landing column", (locale, policy) => {
    render(<LegalPage locale={locale} policy={policy} />);
    const legal = getMessages(locale).legal;
    const policyCopy = legal[policy];
    const region = screen.getByRole("region", { name: policyCopy.title });
    const heading = within(region).getByRole("heading", { level: 1 });
    expect(heading.id).toBe("legal-heading");
    expect(heading.closest("[data-heading-layout]")?.classList.contains("md:sticky")).toBe(true);
    expect(region.getAttribute("data-layout")).toBe("landing");
    const sections = within(region).getAllByRole("heading", { level: 2 });
    expect(sections.map((section) => section.textContent)).toEqual([
      ...policyCopy.sections.map(({ title }) => title),
      legal.contact,
    ]);
    expect(
      within(region).getByRole("link", { name: "yilmazyu@gmail.com" }).getAttribute("href"),
    ).toBe("mailto:yilmazyu@gmail.com");
    expect(Boolean(within(region).queryByRole("link", { name: "Google Account" }))).toBe(
      policy === "privacy",
    );
  });
});
