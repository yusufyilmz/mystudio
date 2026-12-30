import { expect, test } from "@playwright/test";

import { expectPageScreenshot } from "./support/screenshot";

// One full-page screenshot per public page. The `visual-desktop` and
// `visual-mobile` projects run each page once at their own viewport.
// Behaviour belongs in `uitests/e2e`; this suite only catches visual drift.
// Baselines come from the pinned Linux image: run CI's browser target
// with `update_visual_baselines`, then commit the `visual-baselines` artifact
// into `__screenshots__/`.
const pages = [
  { name: "home", path: "/" },
  { name: "login", path: "/login" },
  { name: "portfolio", path: "/designer-example" },
  { name: "example-portfolio", path: "/portfolios/examples/maya-chen" },
];

test.use({ reducedMotion: "reduce" });

for (const { name, path } of pages) {
  test(`${name} page`, async ({ page }) => {
    await expectPageScreenshot(page, path, {
      name,
      async ready() {
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
        if (path !== "/") return;

        // Paint deferred sections and trigger the library's intersection observer.
        await page.addStyleTag({
          content:
            'main [class*="content-visibility:auto"] { content-visibility: visible !important; }',
        });
        const library = page.locator("#section-library");
        await library.scrollIntoViewIfNeeded();
        await expect(library.getByRole("searchbox")).toBeVisible();
        await page.evaluate(() => window.scrollTo({ behavior: "instant", top: 0 }));
      },
    });
  });
}
