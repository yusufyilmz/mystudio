// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { getMessages } from "@internal/config/i18n";
import { PageFrame } from "@mystudio/ui/page-shell";

import { DraftUnavailable } from "./DraftUnavailable";

describe("Unreadable draft", () => {
  afterEach(cleanup);

  it.each(["en", "tr"] as const)("keeps the existing draft and offers recovery in %s", (locale) => {
    const retry = "/studio/sites/fictional/pages/home?editor=simple";
    const labels = getMessages(locale).studio.draftRecovery;
    render(
      <PageFrame>
        <DraftUnavailable locale={locale} retry={retry} />
      </PageFrame>,
    );

    const heading = screen.getByRole("heading", { level: 1, name: labels.title });
    expect(heading.closest("[data-page-state='page']")?.parentElement).toBe(
      screen.getByRole("main"),
    );
    expect(screen.getByRole("alert").textContent).toContain(labels.warning);
    expect(screen.getByRole("alert").textContent).toContain(labels.description);
    expect(screen.getByRole("link", { name: labels.retry }).getAttribute("href")).toBe(retry);
    expect(screen.getByRole("link", { name: labels.back }).getAttribute("href")).toBe(
      "/studio/sites",
    );
  });
});
