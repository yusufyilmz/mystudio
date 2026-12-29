import { expect, test } from "@playwright/test";

test.describe("Public portfolio examples", () => {
  test.use({ reducedMotion: "reduce" });

  test("opens a sample and its PDF before sign-in, then starts with the selected layout", async ({
    page,
  }) => {
    await page.goto("/?lang=en");
    const frame = page.locator("main#page-content").locator("..");
    const header = frame.locator(":scope > div > header");
    const footer = frame.locator(":scope > footer");
    await header.evaluate((element) => {
      element.dataset.navigationProbe = "header";
    });
    await footer.evaluate((element) => {
      element.dataset.navigationProbe = "footer";
    });
    const start = page.getByRole("link", { name: "Create your portfolio" });
    for (let i = 0; i < 10 && !(await start.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press("Tab");
    }
    await expect(start).toBeFocused();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("link", { name: "Download sample CV" }).click(),
    ]);
    expect(await download.failure()).toBeNull();
    expect(download.suggestedFilename()).toBe("Maya_Chen_CV.pdf");
    await page.getByRole("link", { name: "Open portfolio" }).click();
    await expect(page).toHaveURL(/\/examples\/maya-chen$/);
    await expect(header).toHaveAttribute("data-navigation-probe", "header");
    await expect(footer).toHaveAttribute("data-navigation-probe", "footer");
    await expect(page.locator("main")).toHaveCount(1);
    const preview = page.getByRole("region", { name: "Fictional portfolio and sample CV" });
    await expect(
      preview.locator("header").filter({ has: page.getByRole("link", { name: "Maya Chen" }) }),
    ).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Use this layout" })).toHaveAttribute(
      "href",
      "/start?layout=designer&lang=en",
    );
    await page.goBack();
    await expect(page).toHaveURL(/\/\?lang=en$/);
    await expect(header).toHaveAttribute("data-navigation-probe", "header");
    await expect(footer).toHaveAttribute("data-navigation-probe", "footer");
    await page.getByRole("link", { name: "Open portfolio" }).click();
    await expect(page).toHaveURL(/\/examples\/maya-chen$/);
    const skip = page.locator('[data-slot="skip-link"][href="#page-content"]');
    await skip.focus();
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#page-content")).toBeFocused();
    await page.getByRole("link", { name: "All examples" }).click();
    await page.getByRole("link", { exact: true, name: "Avery Morgan" }).click();
    await page.getByRole("link", { name: "Use this layout" }).click();
    await expect(page).toHaveURL(/\/login\?layout=engineer$/);
    await expect(header).toHaveAttribute("data-navigation-probe", "header");
    await expect(footer).toHaveAttribute("data-navigation-probe", "footer");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await page.getByRole("button", { name: /Switch language/ }).click();
    await page.getByRole("menuitemradio", { name: "Türkçe" }).click();
    await expect(page).toHaveURL(/\/login\?layout=engineer&lang=tr$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
  });

  test("shows the same fictional work in both interface languages and all three themes", async ({
    page,
  }, info) => {
    await page.goto("/tr");
    for (const lang of ["tr", "en"]) {
      if (lang === "en") {
        await page.getByRole("button", { name: /Dili değiştir/ }).click();
        await page.getByRole("menuitemradio", { name: "English" }).click();
        await expect(page).toHaveURL(/\/\?lang=en$/);
      }
      const root = page.locator("html");
      await expect(root).toHaveAttribute("lang", lang);
      await expect(page.getByRole("link", { exact: true, name: "Maya Chen" })).toBeVisible();
      for (const [en, tr, mode, theme] of [
        ["Dark", "Koyu", "dark", "platform"],
        ["Light", "Açık", "light", "platform"],
        ["Paper", "Kâğıt", "light", "paper"],
      ] as const) {
        await page
          .getByRole("button", { name: lang === "tr" ? "Tema seç" : "Choose theme" })
          .click();
        await page.getByRole("menuitemradio", { name: lang === "tr" ? tr : en }).click();
        await expect(root).toHaveAttribute("data-mode", mode);
        await expect(root).toHaveAttribute("data-theme", theme);
        await expect(page.getByRole("menu")).toHaveCount(0);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        ).toBe(true);
        const name = `home-${lang}-${theme}-${mode}.png`;
        const path = info.outputPath(name);
        await page.screenshot({ animations: "disabled", fullPage: true, path });
        await info.attach(name, { contentType: "image/png", path });
      }
    }
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "paper");
    await page.getByRole("link", { name: "Create your portfolio" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("keeps a direct missing example at 404 and offers localized recovery", async ({ page }) => {
    await page.setViewportSize({ height: 760, width: 320 });
    const response = await page.goto("/examples/not-an-example?lang=tr");
    expect(response?.status()).toBe(404);
    const main = page.locator("main#page-content");
    const frame = main.locator("..");
    const header = frame.locator(":scope > div > header");
    const footer = frame.locator(":scope > footer");
    await expect(main.getByRole("heading", { level: 1, name: "Sayfa Bulunamadı" })).toBeVisible();
    await expect(header).toBeVisible();
    await expect(footer).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    await header.evaluate((element) => {
      element.dataset.navigationProbe = "header";
    });
    await footer.evaluate((element) => {
      element.dataset.navigationProbe = "footer";
    });
    await main.getByRole("link", { name: "Ana sayfaya git" }).click();
    await expect(page).toHaveURL(/\/tr$/);
    await expect(header).toHaveAttribute("data-navigation-probe", "header");
    await expect(footer).toHaveAttribute("data-navigation-probe", "footer");
    await expect(main.getByRole("region", { name: "Düzenleri keşfet" })).toBeVisible();
  });
});
