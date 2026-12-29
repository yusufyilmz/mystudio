import type { Page } from "@playwright/test";

import { expect, fixtureServerUrl, fixtureToken, test } from "../support/fixture-owners";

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
  await expect(page).toHaveURL("/tr#questions");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
  await banner.getByRole("button", { name: /Dili değiştir/ }).click();
  await page.getByRole("menuitemradio", { name: /English/ }).click();
  await expect(page).toHaveURL("/#questions");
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

test("a delayed selected-site draft keeps one frame through recovery", async ({
  page,
  request,
  seedOwner,
}, info) => {
  if (info.project.name.startsWith("mobile"))
    await page.setViewportSize({ height: 720, width: 320 });
  const owner = await seedOwner("pageforge");
  await page.goto("/studio/sites/new");
  await page.getByRole("textbox", { name: "Page title" }).fill("Fixture page for recovery");
  await page.getByRole("button", { name: "Create page" }).click();
  await expect(page).toHaveURL(/\/studio\/sites\/[a-f0-9-]+\/pages\/[a-f0-9-]+$/);
  const draft = new URL(page.url()).pathname;
  const [, siteId, pageId] = draft.match(/\/sites\/([^/]+)\/pages\/([^/]+)$/) ?? [];
  if (!siteId || !pageId) throw new Error("Missing fixture identifiers");

  const gate = `${fixtureServerUrl}/__test/builder-read?siteId=${siteId}&pageId=${pageId}`;
  const headers = {
    authorization: `Bearer ${fixtureToken(owner, Math.floor(Date.now() / 1000) + 3600)}`,
  };
  async function setRead(mode: "hold" | "fail" | "clear") {
    const response = await request.post(`${gate}&mode=${mode}`, { headers });
    expect(response.status(), `fixture draft read: ${mode}`).toBe(204);
  }

  try {
    await setRead("hold");
    await page.goto(draft, { waitUntil: "commit" });
    await expect
      .poll(async () => {
        const state = await request.get(gate, { headers });
        return (await state.json()).pending;
      })
      .toBeGreaterThan(0);

    const frame = page.locator("[data-page-frame]");
    const main = frame.locator("main#page-content");
    const pending = main.locator(':scope > [data-page-state="page"] [role="status"]');
    await expect(frame).toHaveCount(1);
    await expect(frame.locator('header[data-context="studio"]')).toHaveCount(1);
    await expect(main).toHaveCount(1);
    await expect(main.getByRole("status")).toHaveCount(1);
    await expect(pending).toContainText("Loading Studio…");
    await expect(main.locator("#admin-content")).toHaveCount(0);
    await info.attach("selected-site-pending", {
      body: await page.screenshot(),
      contentType: "image/png",
    });

    await setRead("fail");
    const banner = main.locator(':scope > [data-page-state="page"]');
    await expect(
      banner.getByRole("heading", { level: 1, name: "Studio can’t open this draft" }),
    ).toBeVisible();
    await expect(frame).toHaveCount(1);
    await expect(main.getByRole("button", { name: /save/i })).toHaveCount(0);
    await expect(banner.getByRole("link", { name: "All sites" })).toHaveAttribute(
      "href",
      "/studio/sites",
    );
    const skip = page.getByRole("link", { name: "Skip to content" });
    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(main).toBeFocused();

    await setRead("clear");
    const retry = banner.getByRole("link", { name: "Try again" });
    await expect(retry).toHaveAttribute("href", draft);
    await retry.focus();
    await page.keyboard.press("Enter");
    await expect(main.getByRole("group", { name: "Page tools" })).toBeVisible();
    await expect(frame).toHaveCount(1);
    await main.getByRole("link", { name: "Back to Site Builder" }).click();
    await expect(page).toHaveURL(`/studio/sites/${siteId}`);
    await page.goBack();
    await expect(page).toHaveURL(draft);
    await expect(main.getByRole("group", { name: "Page tools" })).toBeVisible();
  } finally {
    await setRead("clear");
  }
});

test("the Trello board keeps its context through card close and offers board recovery", async ({
  page,
  seedOwner,
}) => {
  await seedOwner("manager");
  await page.goto("/studio/trello");
  await expect(page.getByRole("heading", { level: 1, name: "Trello boards" })).toBeVisible();
  await page.getByRole("link", { name: "Open board: Fixture roadmap" }).click();
  const boardHeading = page.getByRole("heading", { level: 1, name: "Fixture roadmap" });
  await expect(boardHeading).toBeVisible();
  const boardNode = await boardHeading.elementHandle();
  const boardUrl = page.url();
  const card = page.getByRole("link", { name: "Milestone review" });
  await card.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Card details" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Name" })).toHaveValue("Milestone review");
  expect(await boardNode?.evaluate((node) => node.isConnected)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(boardUrl);
  await expect(dialog).toHaveCount(0);
  await expect(card).toBeFocused();

  await page.getByRole("link", { name: "All boards" }).click();
  const failed = page.getByRole("link", { name: "Open board: Fixture unavailable board" });
  const failedHref = await failed.getAttribute("href");
  if (!failedHref) throw new Error("Missing fixture board link");
  await failed.click();
  const recovery = page.locator('main > [data-page-state="page"]');
  await expect(recovery.getByRole("heading", { level: 1 })).toHaveText("Could not load this board");
  await expect(recovery.getByRole("link", { name: "Try again" })).toHaveAttribute(
    "href",
    failedHref,
  );
  await recovery.getByRole("link", { name: "All boards" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Trello boards" })).toBeVisible();

  await page.goto("/studio/portfolios");
  await expect(page.getByRole("heading", { name: "No temporary portfolios yet" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Create a portfolio" })).toBeEnabled();
});
