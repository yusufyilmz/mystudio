import { renderToStaticMarkup } from "react-dom/server";

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Locale } from "@internal/config/i18n";
import { AppearanceOptions } from "@mystudio/ui/appearance";

import RootLayout from "@/app/layout";

const request = vi.hoisted(() => ({
  locale: "tr" as Locale,
  pathname: "/tr",
  preferences: new Map<string, string>(),
}));

vi.mock(import("next/font/local"), () => ({ default: () => ({ variable: "font" }) as any }));
vi.mock(import("next/headers"), () => ({
  cookies: async () =>
    ({
      get: (name: string) => {
        const value = request.preferences.get(name);
        return value ? { name, value } : undefined;
      },
    }) as Awaited<ReturnType<typeof import("next/headers").cookies>>,
}));
vi.mock(import("next/navigation"), async (original) => ({
  ...(await original()),
  usePathname: () => request.pathname,
}));
vi.mock(import("@/utils/locale"), () => ({ getLocale: async () => request.locale }));
vi.mock(import("@/env"), () => ({
  env: { MYDEVSTUDIO_ORIGIN: "https://studio.example.test" } as typeof import("@/env").env,
}));

describe("MyDevPortfolio root layout", () => {
  beforeEach(() => {
    request.locale = "tr";
    request.pathname = "/tr";
    request.preferences.clear();
  });

  it("frames every page in one main, with a skip link in the page language", async () => {
    const html = renderToStaticMarkup(await RootLayout({ children: <h1>Portfolyo</h1> }));

    expect(html.match(/<main\b/g)).toHaveLength(1);
    expect(html).toMatch(/<main[^>]* id="page-content"[^>]*><h1>Portfolyo<\/h1><\/main>/);
    expect(html).toContain('<html data-accent="cyan"');
    expect(html).toContain("İçeriğe geç");
  });

  it("supplies the Turkish interface catalog to shared controls", async () => {
    const html = renderToStaticMarkup(await RootLayout({ children: <AppearanceOptions /> }));
    expect(html).toContain("Görünümde ara");
  });

  it.each([
    ["/", "en", "#examples", "Examples"],
    ["/tr", "tr", "#examples", "Örnekler"],
    ["/login", "tr", "/tr#examples", "Örnekler"],
    ["/setup", "en", "/#examples", "Examples"],
    ["/examples/maya-chen", "en", "/#examples", "Examples"],
    ["/examples/missing", "tr", "/tr#examples", "Örnekler"],
  ] as const)("keeps the platform pair around %s", async (pathname, locale, href, examples) => {
    request.locale = locale;
    request.pathname = pathname;
    const html = renderToStaticMarkup(await RootLayout({ children: <h1>Portfolio</h1> }));

    expect(html.match(/<header\b/g)).toHaveLength(1);
    expect(html.match(/<footer\b/g)).toHaveLength(1);
    expect(html).toMatch(/<\/header>.*<main [^>]*>.*<\/main><footer /);
    expect(html).toContain(`href="${href}"`);
    expect(html).toContain(examples);
    expect(html).toContain('href="https://studio.example.test/auth/privacy"');
    expect(html).toContain('href="https://studio.example.test/auth/terms"');
  });

  it("keeps the editor's one frame and skip link without platform chrome", async () => {
    request.pathname = "/maya-example/edit";
    const html = renderToStaticMarkup(
      await RootLayout({ children: <h1 data-keep-skip-link="">Taslak</h1> }),
    );
    expect(html).not.toContain("<header");
    expect(html).not.toContain("<footer");
    expect(html.match(/<main\b/g)).toHaveLength(1);
    expect(html).toContain('href="#page-content"');
    expect(html).toContain("data-keep-skip-link");
  });

  it("renders Paper and its mode from the same first-paint preferences as the provider", async () => {
    request.preferences.set("mvp-mode", "light");
    request.preferences.set("mvp-theme", "paper");
    const html = renderToStaticMarkup(await RootLayout({ children: <h1>Portfolyo</h1> }));
    expect(html).toMatch(/<html [^>]*data-mode="light"/);
    expect(html).toMatch(/<html [^>]*data-theme="paper"/);
  });
});
