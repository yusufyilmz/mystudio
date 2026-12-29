import { expect, type Page, test } from "@playwright/test";

import { seedFixtureOwner, signInAs } from "../support/fixture-owners";

type NextWindow = { next: { router: { push: (href: string) => void } } };

// The home page uses plain anchors, so drive the app router the way a `<Link>` does.
const push = (page: Page, url: string) =>
  page.evaluate((href) => (window as unknown as NextWindow).next.router.push(href), url);

const outerHeader = "header[data-context]:not(main header)";
const outerFooter = 'footer:not(main footer, [role="dialog"] footer)';

/** A visitor preview may supply its own navigation inside the host main. */
async function expectFrame(page: Page, context: "public" | "studio" | null) {
  await expect(page.locator("main")).toHaveCount(1);
  await expect(page.locator("main")).toHaveId("page-content");
  // By attribute, not role: an open dialog hides the header from the accessibility tree.
  const header = page.locator(outerHeader);
  if (context) await expect(header).toHaveAttribute("data-context", context);
  else await expect(header, page.url()).toHaveCount(0);
  if (context === "public") await expect(page.locator(outerFooter)).toHaveCount(1);
}

test("header search filters the lazy section library and closes in Turkish", async ({ page }) => {
  await page.goto("/tr");
  const header = page.getByRole("banner").first();
  const search = header.getByRole("button", { name: "Bölüm örneklerini filtrele" });
  await search.click();
  const field = header.getByRole("searchbox");
  await field.fill("timeline");
  await field.press("Enter");
  const library = page.locator("#section-library");
  await expect(library.getByRole("searchbox")).toHaveValue("timeline");
  await expect(library.getByRole("searchbox")).toBeInViewport();
  await expect(library.getByRole("button", { name: /Timeline Show the journey/ })).toBeVisible();
  await expect(search).toHaveAttribute("aria-expanded", "false");
});

test("the platform chrome stays mounted across navigation, the overlay and Back", async ({
  page,
}) => {
  await page.goto("/");
  await expectFrame(page, "public");
  const header = page.locator(outerHeader);
  const footer = page.locator(outerFooter);
  const headerNode = await header.elementHandle();
  const footerNode = await footer.elementHandle();
  const originalChrome = async () => {
    await expectFrame(page, "public");
    expect(await header.evaluate((node, previous) => node === previous, headerNode)).toBe(true);
    expect(await footer.evaluate((node, previous) => node === previous, footerNode)).toBe(true);
  };

  const opener = header.getByRole("link", { exact: true, name: "Sign in" });
  await opener.click();
  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("dialog", { name: "Sign in" })).toBeVisible();
  await originalChrome();
  await page.goBack();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(opener).toBeFocused();
  await originalChrome();

  await footer.getByRole("link", { name: "Privacy Policy" }).click();
  await expect(page).toHaveURL("/auth/privacy");
  await expect(page.getByRole("heading", { level: 1, name: "Privacy Policy" })).toBeVisible();
  await originalChrome();
  await footer.getByRole("link", { name: "Terms of Service" }).click();
  await expect(page).toHaveURL("/auth/terms");
  await originalChrome();

  for (const url of ["/portfolios/examples/maya-chen", "/?chat=preview", "/tr"]) {
    await push(page, url);
    await expect(page).toHaveURL(url);
    await originalChrome();
  }
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await page.goBack();
  await expect(page).toHaveURL("/?chat=preview");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await originalChrome();
});

test("platform chrome surrounds direct login, legal, examples, chat and missing examples", async ({
  page,
}) => {
  for (const url of [
    "/tr",
    "/login",
    "/auth/privacy",
    "/auth/terms",
    "/portfolios/examples/maya-chen",
    "/?chat=preview",
    "/tr?chat=preview",
  ]) {
    await page.goto(url);
    await expectFrame(page, "public");
  }
  const missing = await page.goto("/portfolios/examples/unknown-sample");
  expect(missing?.status()).toBe(404);
  await expectFrame(page, "public");
  await expect(page.locator('main > [data-variant="not-found"]')).toBeVisible();
});

test("the platform search carries its query from legal pages to the localized library", async ({
  page,
}) => {
  await page.goto("/auth/privacy");
  const footer = page.locator(outerFooter);
  await footer.getByRole("button", { name: /Switch language/ }).click();
  await page.getByRole("menuitemradio", { name: /Türkçe/ }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.locator(outerHeader).locator('a[href="/tr#examples"]')).toBeAttached();

  const header = page.locator(outerHeader);
  await page.waitForLoadState("load");
  const trigger = header.getByRole("button", { name: "Bölüm örneklerini filtrele" });
  await trigger.click();
  await expect(header.getByRole("button", { name: "Aramayı kapat" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  const search = header.getByRole("searchbox");
  await search.fill("timeline");
  await search.press("Enter");
  await expect(page).toHaveURL("/tr?q=timeline#section-library");
  await expect(page.locator("#section-library").getByRole("searchbox")).toHaveValue("timeline");
  await page.goBack();
  await expect(page).toHaveURL("/auth/privacy");
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
});

test("changing the language on the direct login preserves a creation return path", async ({
  page,
}) => {
  const href = "/login?next=%2Fstudio%2Fsites%2Fnew";
  await page.goto(href);
  const footer = page.locator(outerFooter);
  await footer.getByRole("button", { name: /Switch language/ }).click();
  await page.getByRole("menuitemradio", { name: /Türkçe/ }).click();
  await expect(page).toHaveURL(href);
  await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  await expect(page.getByRole("main").getByLabel("E-posta", { exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expectFrame(page, "public");
});

test("the skip link speaks the page language and moves focus to the content", async ({ page }) => {
  await page.goto("/tr");
  const skip = page.getByRole("link", { name: "İçeriğe geç" });
  await expect(skip).toHaveAttribute("href", "#page-content");
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();

  // The host and the preview provide skip targets for different regions.
  await page.goto("/portfolios/examples/maya-chen");
  const hostSkip = page.locator('a[href="#page-content"]');
  await expect(
    page.locator('main [data-slot="skip-link"]:not([href="#page-content"])'),
  ).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(hostSkip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("Studio URLs get the Studio header and route handlers still answer", async ({
  context,
  page,
  request,
}) => {
  // Loads many pages, the editor among them.
  test.slow();
  const owner = await seedFixtureOwner(request, "starter");
  await signInAs(context, owner);

  for (const [url, footers] of [
    ["/studio", 1],
    ["/studio/account", 1],
    [`/${owner.username}/edit`, 0],
  ] as const) {
    await page.goto(url);
    await expect(page).toHaveURL(url);
    await expectFrame(page, "studio");
    // The editor's setup dialog has a footer of its own.
    const footer = page.locator('footer:not(main footer, [role="dialog"] footer)');
    await expect(footer, url).toHaveCount(footers);
  }
  const id = "3f8b1a52-6a0e-4a53-9a3a-0c6d8b1a2f10";
  for (const url of [
    "/studio/chat",
    `/studio/sites/${id}/pages/${id}/preview`,
    `/${owner.username}`,
  ]) {
    await page.goto(url);
    await expectFrame(page, null);
  }

  // The frame must also change when opening chat without a reload.
  await page.goto("/studio/account");
  for (const [url, frame] of [
    ["/studio/chat", null],
    ["/studio", "studio"],
    [`/${owner.username}`, null],
  ] as const) {
    await expect(async () => {
      await push(page, url);
      await expect(page).toHaveURL(url, { timeout: 2_000 });
    }).toPass();
    await expectFrame(page, frame);
  }
  for (const url of ["/robots.txt", "/sitemap.xml", "/portfolios/examples/maya-chen/cv.pdf"])
    expect((await page.request.get(url)).status(), url).toBe(200);
});

test("Studio links keep the document across account and billing", async ({
  page,
  context,
  request,
}) => {
  const owner = await seedFixtureOwner(request, "starter");
  await signInAs(context, owner);
  await page.goto("/studio");
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));
  for (const href of ["/studio/account", "/studio", "/studio/billing"]) {
    if (href === "/studio") {
      const menu = page.getByRole("button", { name: "Studio navigation" });
      if (await menu.isVisible()) await menu.click();
      await page.getByRole("link", { exact: true, name: "Workspace" }).first().click();
    } else await page.locator(`main a[href="${href}"]:visible`).first().click();
    await expect(page).toHaveURL(href);
    expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
  }
  await page.locator('footer a[href="/studio"]:visible').first().click();
  await expect(page).toHaveURL("/studio");
  expect(await page.evaluate(() => "sameDocument" in window)).toBe(true);
});
