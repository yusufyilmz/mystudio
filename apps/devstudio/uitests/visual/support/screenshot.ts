import { expect, type Page } from "@playwright/test";

type PageScreenshotOptions = {
  // Name of the baseline file, stored next to the spec in `<spec>-snapshots/`.
  name: string;
  ready: () => Promise<void>;
  fullPage?: boolean;
};

// Waits until the document height stops changing, so lazily revealed sections
// and font swaps do not leak into the capture.
export async function waitForStableLayout(page: Page, timeout = 15_000) {
  await page.evaluate(() => document.fonts.ready);
  let previous = -1;
  await expect
    .poll(
      async () => {
        const height = await page.evaluate(() => document.documentElement.scrollHeight);
        const stable = height === previous;
        previous = height;
        return stable;
      },
      { intervals: [500], timeout },
    )
    .toBe(true);
}

// Renders the page, waits for its ready landmark and stable layout, then
// compares a screenshot against the stored baseline.
export async function expectPageScreenshot(
  page: Page,
  path: string,
  { name, ready, fullPage = true }: PageScreenshotOptions,
) {
  const response = await page.goto(path);
  expect(response?.ok(), `Expected ${path} to return a successful response`).toBe(true);
  await ready();
  await waitForStableLayout(page);
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage, timeout: 15_000 });
}
