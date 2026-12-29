// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import MissingSite from "@/app/(studio)/[username]/[[...path]]/not-found";

const request = vi.hoisted(() => ({ host: "localhost", locale: "en" }));
vi.mock(import("next/headers"), () => ({
  headers: async () => new Headers({ host: request.host }),
}));
vi.mock(
  import("@internal/config"),
  () =>
    ({
      urls: { studio: { siteUrl: () => "https://studio.example" } },
    }) as any,
);
vi.mock(
  import("@/lib/i18n/get-interface-locale"),
  () =>
    ({
      getInterfaceLocale: async () => request.locale,
    }) as any,
);
vi.mock(import("@/lib/pageforge/publishing/domain-routing"), () => ({
  customDomainsEnabled: () => true,
  isHostedPageForgeHost: (host: string) => host === "localhost",
}));

describe("Unavailable public site", () => {
  afterEach(cleanup);

  it.each([
    ["localhost", "en", "This page isn’t available.", "/", "/login"],
    [
      "private.example",
      "tr",
      "Bu sayfa şu anda kullanılamıyor.",
      "https://studio.example/tr",
      "https://studio.example/login",
    ],
  ])("offers safe destinations on %s", async (host, locale, title, home, signIn) => {
    Object.assign(request, { host, locale });
    const { container } = render(await MissingSite());
    const region = screen.getByRole("region", { name: title });
    expect(region.dataset.pageState).toBe("standalone");
    expect(region.lang).toBe(locale);
    expect(screen.getByRole("alert").textContent).toContain(title);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(title);
    expect(container.textContent).not.toContain(host);
    expect(container.querySelector('[data-background-effect="spotlight"]')).toBeTruthy();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      home,
      signIn,
    ]);
  });
});
