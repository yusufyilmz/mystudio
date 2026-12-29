// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";

import NotFound from "@/app/not-found";

describe("MyDevPortfolio not-found page", () => {
  afterEach(cleanup);

  it.each([
    ["en", "Page not found", "Go Home", "/"],
    ["tr", "Sayfa Bulunamadı", "Ana sayfaya git", "/tr"],
  ] as const)("offers a localized Home link in %s", (locale, heading, home, href) => {
    render(
      <LocaleProvider locale={locale} messages={getMessages(locale)}>
        <NotFound />
      </LocaleProvider>,
    );
    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeTruthy();
    expect(screen.getByRole("link", { name: home }).getAttribute("href")).toBe(href);
    expect(screen.queryByRole("main")).toBeNull();
  });
});
