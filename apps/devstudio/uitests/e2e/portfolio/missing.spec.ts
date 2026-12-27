import { expect, test } from "@playwright/test";

test("unknown usernames return 404 instead of another person’s portfolio", async ({ page }) => {
  const response = await page.goto("/missing-portfolio");
  expect(response?.status()).toBe(404);
  await expect(page.locator("#main-content")).toHaveCount(0);
  const state = page.getByRole("region", { name: "This page isn’t available." });
  await expect(state).toHaveAttribute("data-variant", "unavailable");
  const home = state.getByRole("link", { name: "Go to homepage" });
  const signIn = state.getByRole("link", { name: "Owner sign in" });
  await expect(home).toHaveAttribute("href", "/");
  await expect(signIn).toHaveAttribute("href", "/login");
  await page.evaluate(() => document.fonts.ready);
  const [first, second] = await Promise.all([home.boundingBox(), signIn.boundingBox()]);
  if (!first || !second) throw new Error("Missing recovery links");
  expect(first.y).toBeCloseTo(second.y);
  expect(first.x + first.width).toBeLessThan(second.x);
});
