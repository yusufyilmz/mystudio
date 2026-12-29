import { expect, test } from "@playwright/test";

test("homepage website examples arrive server-rendered and open their samples", async ({
  page,
  request,
}) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain("olive kitchen");
  expect(html).toContain("/examples/restaurant-dish.svg");
  await page.goto("/");
  await page
    .getByRole("heading", { name: "Where would you like to start?" })
    .scrollIntoViewIfNeeded();
  await page
    .locator("#examples")
    .getByRole("button", { name: /^Preview: Portfolio/ })
    .click();
  await page.getByRole("dialog").getByRole("link", { name: "View example" }).click();
  await expect(page).toHaveURL("/portfolios/examples/maya-chen");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Maya");
});

test("section gallery opens on demand and returns focus to its trigger", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Filter live section examples" }).click();
  const search = header.getByRole("searchbox");
  await search.fill("timeline");
  await search.press("Enter");
  const trigger = page.getByRole("button", { name: "Open section gallery" });
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveCount(0);
  await trigger.focus();
  await page.keyboard.press("Enter");
  const preview = dialog.getByRole("region", { name: /section example$/ });
  await expect(preview).toHaveCount(1);
  await expect(preview).toHaveAttribute("aria-label", "About Hero section example");
  await page.keyboard.press("ArrowRight");
  await expect(preview).toHaveCount(1);
  await expect(preview).toHaveAttribute("aria-label", "About section example");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

const demos = [
  ["lena-park", "Lena Park", "designer", "paper", "en"],
  ["noah-bell", "Noah Bell", "consultant", "graphite", "en"],
  ["ada-woods", "Ada Woods", "minimal", "bloom", "en"],
  ["robin-lane", "Robin Lane", "creator", "paper", "en"],
  ["avery-morgan", "Avery Morgan", "engineer", "studio", "en"],
  ["maya-chen", "Maya Chen", "designer", "paper", "en"],
  ["alex-rivera", "Alex Rivera", "consultant", "graphite", "en"],
  ["jamie-reed", "Jamie Reed", "minimal", "paper", "en"],
  ["samir-kaya", "Samir Kaya", "engineer", "graphite", "tr"],
  ["luna-ortiz", "Luna Ortiz", "designer", "bloom", "en"],
  ["deniz-arslan", "Deniz Arslan", "consultant", "studio", "en"],
  ["sofia-marin", "Sofía Marín", "minimal", "bloom", "es"],
] as const;
// One demo per portfolio type; the rest share the same page and CV code.
const demoPerType = demos.filter(
  (demo, index) => demos.findIndex((other) => other[2] === demo[2]) === index,
);
for (const [slug, name, type, theme, language] of demoPerType) {
  test(`${name} opens a complete fictional ${type} portfolio and CV`, async ({ page, request }) => {
    const response = await page.goto(`/portfolios/examples/${slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(name.split(" ")[0] ?? name);
    const preview = page.locator("main [data-keep-skip-link]");
    await expect(preview).toHaveAttribute("lang", language);
    await expect(preview).toHaveAttribute("data-portfolio-theme", theme);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "platform");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
    const schema = await page.locator('script[type="application/ld+json"]').textContent();
    expect(schema).toContain('"@type":"WebSite"');
    expect(schema).not.toContain('"@type":"Person"');
    expect(schema).not.toContain("Yusuf");
    await expect(page.getByText("Fictional portfolio · Sample work and CV")).toBeVisible();
    await expect(
      page.getByRole("complementary", { name: "Example portfolio" }).locator('a[href="/studio"]'),
    ).toHaveText("Create your portfolio ↗");
    await expect(page.getByRole("link", { name: "Download sample CV" })).toHaveAttribute(
      "href",
      `/portfolios/examples/${slug}/cv.pdf`,
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
      false,
    );
    const pdf = await request.get(`/portfolios/examples/${slug}/cv.pdf`);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["x-robots-tag"]).toBe("noindex, nofollow");
    expect(pdf.headers()["content-language"]).toBe(language);
    expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  });
}
test("unknown demos return 404 without a database fallback", async ({ page, request }) => {
  const pageResponse = await page.goto("/portfolios/examples/not-a-demo");
  expect(pageResponse?.status()).toBe(404);
  const pdf = await request.get("/portfolios/examples/not-a-demo/cv.pdf");
  expect(pdf.status()).toBe(404);
});
