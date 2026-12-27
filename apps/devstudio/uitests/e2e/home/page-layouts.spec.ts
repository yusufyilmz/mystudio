import type { Page } from "@playwright/test";

import { expect, test } from "../support/fixture-owners";

async function expectStickyBanner(page: Page) {
  const card = page
    .locator('main [data-slot="card"]')
    .filter({ has: page.locator("h1") })
    .first();
  await expect(card).toHaveCSS("position", "sticky");
  const headerBottom = await page
    .getByRole("banner")
    .evaluate((el) => el.getBoundingClientRect().bottom);
  const panel = page.locator(".editor-workspace-main");
  const initial = await card.boundingBox();
  if (!initial) throw new Error("Missing editor banner");
  expect(initial.y).toBeGreaterThanOrEqual(headerBottom);
  for (const fraction of [0, 0.5, 1]) {
    const position = await panel.evaluate((element, fraction) => {
      element.scrollTo({
        behavior: "instant",
        top: fraction * (element.scrollHeight - element.clientHeight),
      });
      const { top, bottom } = element.getBoundingClientRect();
      return { bottom, distance: element.scrollTop, height: innerHeight, top };
    }, fraction);
    if (fraction) expect(position.distance).toBeGreaterThan(0);
    expect(position.top - initial.y - initial.height).toBeCloseTo(16);
    expect(position.bottom).toBeLessThanOrEqual(position.height + 1);
    expect(await card.boundingBox()).toEqual(initial);
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight - innerHeight),
  ).toBeLessThanOrEqual(1);
}

test("Platform navigation, footer language and theme work across sizes", async ({ page }) => {
  await page.goto("/");
  const banner = page.getByRole("banner");
  await expect(page.getByRole("main")).toHaveId("page-content");
  await expect(banner.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
  const menu = banner.getByRole("button", { name: "Open navigation" });
  if (await menu.isVisible()) await menu.click();
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await expect(navigation.getByRole("link")).toHaveCount(6);
  await navigation.getByRole("link", { name: "Questions" }).click();
  await expect(page).toHaveURL(/#questions$/);
  await expect(page.getByRole("dialog", { name: "Main navigation" })).toHaveCount(0);
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("button", { exact: true, name: "Light" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
  await expect(banner.getByRole("button", { name: /Switch language/ })).toBeVisible();
  await footer.getByRole("button", { name: /Switch language/ }).click();
  await page.getByRole("menuitemradio", { name: /Türkçe/ }).click();
  await expect(page).toHaveURL("/tr");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
  await banner.getByRole("button", { name: /Dili değiştir/ }).click();
  await page.getByRole("menuitemradio", { name: /English/ }).click();
  await expect(page).toHaveURL("/");
  await footer.locator('a[href="/auth/privacy"]').click();
  await expect(page.getByRole("main")).toHaveId("page-content");
  await expect(banner.locator('a[data-slot="brand"]')).toHaveAttribute("href", "/");
  await expect(page.locator("main [data-split-layout] #legal-heading")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const policy of ["privacy", "terms"]) {
  test(`The ${policy} title stays beside the policy on desktop and stacks on mobile`, async ({
    page,
  }) => {
    await page.goto(`/auth/${policy}`);
    const heading = page.locator("main #legal-heading");
    await expect(heading).toBeVisible();
    const layout = await heading.evaluate((title) => {
      const content = title.closest("section")?.querySelector("ul");
      if (!content) throw new Error("Missing policy content");
      window.scrollTo({ behavior: "instant", top: 100 });
      const first = title.getBoundingClientRect();
      const list = content.getBoundingClientRect();
      window.scrollTo({ behavior: "instant", top: 200 });
      return {
        beside: first.right < list.left,
        desktop: matchMedia("(min-width: 48rem)").matches,
        headingScroll: first.top - title.getBoundingClientRect().top,
        listScroll: list.top - content.getBoundingClientRect().top,
      };
    });
    expect(layout.beside).toBe(layout.desktop);
    expect(layout.listScroll).toBeGreaterThan(0);
    expect(layout.headingScroll).toBeCloseTo(layout.desktop ? 0 : layout.listScroll);
  });
}

test("Studio shows workspace controls and keeps the editor free of the footer", async ({
  page,
  seedOwner,
}) => {
  const { username } = await seedOwner("workspace");
  await page.goto("/studio/account");
  const banner = page.getByRole("banner");
  await expect(banner).toHaveAttribute("data-context", "studio");
  const profile = banner.getByRole("button", { name: "Profile menu" });
  await expect(profile).toBeVisible();
  await expect(profile).toHaveAttribute("data-layout", "compact");
  await expect(profile).toHaveCSS("box-shadow", "none");
  await expect(banner.getByRole("button", { name: /Switch language/ })).toBeVisible();
  await expect(page.getByRole("contentinfo").locator('a[href="/studio"]')).toBeVisible();
  await expect(page.getByRole("main")).toHaveId("page-content");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto(`/${username}/edit`);
  await expect(banner).toHaveAttribute("data-context", "studio");
  await expect(banner.getByRole("button", { name: "Appearance controls" })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
  await expectStickyBanner(page);
  await page.getByRole("button", { exact: true, name: "Review & publish" }).click();
  const back = page.getByRole("button", { exact: true, name: "Back to preview" });
  await expect(back).toBeInViewport();
  await expect
    .poll(() =>
      back.evaluate((button) => {
        const banner = document.querySelector('main [data-slot="card"]:has(h1)');
        return (
          banner && button.getBoundingClientRect().top >= banner.getBoundingClientRect().bottom
        );
      }),
    )
    .toBe(true);
});
