// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import ExamplePage from "@/app/examples/[slug]/page";

vi.mock(import("@/utils/locale"), () => ({ getLocale: async () => "tr" }));
describe("Fictional portfolio", () => {
  afterEach(cleanup);
  it.each([
    ["maya-chen", "designer", "Atlas wayfinding"],
    ["avery-morgan", "engineer", "Beacon developer portal"],
    ["alex-rivera", "consultant", "Discovery toolkit"],
  ])(
    "renders the %s sample, its CV and its localized layout link",
    async (slug, layout, project) => {
      render(await ExamplePage({ params: Promise.resolve({ slug }) }));
      expect(screen.getByRole("link", { name: "Tüm örnekler" }).getAttribute("href")).toBe(
        "/tr#examples",
      );
      expect(screen.getByRole("link", { name: "Bu düzeni kullan" }).getAttribute("href")).toBe(
        `/start?layout=${layout}&lang=tr`,
      );
      expect(screen.getByRole("link", { name: "Örnek CV’yi indir" }).getAttribute("href")).toBe(
        `/examples/${slug}/cv.pdf`,
      );
      expect(screen.getAllByText(project).length).toBeGreaterThan(0);
      const preview = screen.getByRole("region", { name: "Kurgusal portfolyo ve örnek CV" });
      expect(preview.hasAttribute("data-keep-skip-link")).toBe(true);
    },
  );

  it("returns a 404 for an unknown sample", async () => {
    await expect(
      ExamplePage({ params: Promise.resolve({ slug: "missing" }) }),
    ).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
  });
});
