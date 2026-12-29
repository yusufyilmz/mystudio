import { expect, test } from "../../support/fixture-owners";

test("the selected site keeps its navigation through settings, collections and Back", async ({
  page,
  seedOwner,
}, info) => {
  test.slow();
  const mobile = info.project.name.startsWith("mobile");
  if (mobile) await page.setViewportSize({ height: 720, width: 320 });
  await seedOwner("pageforge");
  await page.goto("/studio/sites/new");
  await page.getByRole("textbox", { name: "Page title" }).fill("Site navigation fixture");
  await page.getByRole("button", { name: "Create page" }).click();
  await expect(page).toHaveURL(/\/studio\/sites\/[a-f0-9-]+\/pages\/[a-f0-9-]+$/, {
    timeout: 15_000,
  });
  const draft = new URL(page.url()).pathname;
  const site = draft.replace(/\/pages\/[^/]+$/, "");
  const idleRequests: string[] = [];
  function collectSiteRequests(request: { url(): string }) {
    const path = new URL(request.url()).pathname;
    if (path.startsWith(`${site}/`)) idleRequests.push(path);
  }
  page.on("request", collectSiteRequests);
  await page.goto(`${site}?editor=simple`);

  const sidebar = page.getByRole("complementary", { name: "Site navigation" });
  const control = page.getByRole("button", { name: "Open site navigation" });
  const frame = page.locator("[data-page-frame]");
  await expect(frame).toHaveCount(1);

  async function navigation() {
    if (!mobile) return sidebar;
    await control.click();
    return page.getByRole("dialog", { name: "Site navigation" });
  }

  const nav = await navigation();
  await expect(nav.getByRole("link", { name: "Pages" })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Domains" })).toHaveCount(0);
  expect(
    idleRequests.filter((path) => /\/(images|release|domains|apps|assistant)(\/|$)/.test(path)),
  ).toEqual([]);
  page.off("request", collectSiteRequests);
  const desktopSidebar = mobile ? null : await sidebar.elementHandle();
  await nav.getByRole("link", { name: "Settings" }).click();
  await expect(page).toHaveURL(`${site}/settings?editor=simple`);
  if (desktopSidebar) expect(await desktopSidebar.evaluate((node) => node.isConnected)).toBe(true);
  await expect(frame).toHaveCount(1);

  const settings = await navigation();
  await expect(settings.getByRole("link", { name: "Settings" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await settings.getByRole("link", { name: "Collections" }).click();
  await expect(page).toHaveURL(`${site}/collections?editor=simple`);
  await expect(page.getByRole("navigation", { name: "Collections" })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(`${site}/settings?editor=simple`);
  if (desktopSidebar) expect(await desktopSidebar.evaluate((node) => node.isConnected)).toBe(true);

  await page.locator('#site-settings input[name="title"]').fill("Updated site title");
  await page.getByRole("button", { name: "Save site settings" }).click();
  await expect(page).toHaveURL(`${site}/settings?settings=saved#settings`);
  if (mobile) {
    const menu = await navigation();
    await expect(menu.getByRole("complementary", { name: "Updated site title" })).toBeVisible();
    await page.keyboard.press("Escape");
  } else {
    await expect(sidebar.getByText("Updated site title")).toBeVisible();
  }

  await page.goto(`${site}?editor=simple#images`);
  await expect(page).toHaveURL(`${site}/images?editor=simple`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
