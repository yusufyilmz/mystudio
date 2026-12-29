// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";

import StudioLoading from "./StudioLoading";

describe("StudioLoading", () => {
  afterEach(cleanup);

  it.each([
    ["en", "Loading Studio…"],
    ["tr", "Studio yükleniyor…"],
  ] as const)("announces the %s status once outside the busy card", (locale, title) => {
    const { container } = render(
      <LocaleProvider locale={locale} messages={getMessages(locale)}>
        <StudioLoading />
      </LocaleProvider>,
    );

    const status = screen.getByRole("status");
    expect(status.contains(screen.getByRole("heading", { level: 1, name: title }))).toBe(true);
    expect(status.closest('[aria-busy="true"]')).toBeNull();
    expect(container.querySelector('[aria-busy="true"] [data-slot="skeleton"]')).toBeTruthy();
    expect(container.querySelector("#admin-content")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
