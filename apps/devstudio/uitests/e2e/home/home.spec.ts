import { expect, test } from "@playwright/test";

import { portfolioColor } from "../support/portfolio-color";

const demoAccents = ["cyan", "yellow", "emerald", "magenta", "red", "indigo"] as const;

test("landing styles retain their pre-migration desktop and mobile metrics", async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1280 });
  await page.goto("/");

  const hero = page.locator('[data-section-layout="hero-orbit"]');
  const title = hero.getByRole("heading", { level: 1 });
  const description = hero.locator(".hero-orbit-copy > p:not(.eyebrow)");
  const intro = page.locator("#features h2").first();

  await expect(hero).toHaveCSS("display", "grid");
  await expect(hero).toHaveCSS("gap", "70px");
  await expect(hero).toHaveCSS("padding-top", "90px");
  await expect(hero).toHaveCSS("padding-bottom", "85px");
  await expect(description).toHaveCSS("font-size", "15px");
  await expect(intro).toHaveCSS("font-size", "51.2px");
  const desktopHeadingSize = await title.evaluate((node) =>
    Number.parseFloat(getComputedStyle(node).fontSize),
  );
  expect(desktopHeadingSize).toBeGreaterThan(78);
  expect(desktopHeadingSize).toBeLessThan(81);

  await page.setViewportSize({ height: 844, width: 390 });
  await expect(hero).toHaveCSS("gap", "43px");
  await expect(hero).toHaveCSS("padding-top", "50px");
  await expect(hero).toHaveCSS("padding-bottom", "50px");
  await expect(title).toHaveCSS("font-size", "62px");
  await expect(description).toHaveCSS("font-size", "14px");
  await expect(intro).toHaveCSS("font-size", "32px");
});

test("the homepage shows six studio feature cards with expandable details", async ({ page }) => {
  await page.goto("/");
  const features = page.locator("#features");
  const cards = features.locator('[data-slot="reveal-card"]');
  await expect(cards).toHaveCount(6);
  await expect(
    features.getByRole("heading", { name: "Create a site that feels like you." }),
  ).toBeVisible();
  await expect(
    features.getByRole("heading", { name: "Make room for your routine." }),
  ).toBeVisible();
  for (const card of await cards.all()) {
    const toggle = card.getByRole("button", { name: /details for/ });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await toggle.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
});

test("homepage introduces PageForge and starts page creation", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("MyDevStudio | A home for your work");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("One studio.");
  await expect(page.getByRole("link", { name: "Explore examples" })).toHaveAttribute(
    "href",
    "#examples",
  );
  await page
    .locator(".hero-orbit-backdrop")
    .getByRole("link", { name: "Create your website" })
    .click();
  await expect(page).toHaveURL("/login?next=%2Fstudio%2Fsites%2Fnew");
});

test("preview supports keyboard tabs and accent selection", async ({ page }) => {
  await page.goto("/");
  const portfolio = page.getByRole("tab", { exact: true, name: "Portfolio" });
  const cv = page.getByRole("tab", { exact: true, name: "CV" });
  await portfolio.focus();
  await portfolio.press("ArrowRight");
  await expect(cv).toBeFocused();
  await expect(cv).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toContainText("YOUR DOWNLOADABLE CV");
  await cv.press("Home");
  await expect(portfolio).toBeFocused();
  await expect(portfolio).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Preview your CV" }).click();
  await expect(cv).toBeFocused();
  const themes = page.locator("#themes");
  await themes.getByRole("radio", { name: "magenta" }).click();
  await expect(page.locator("#preview [data-preview-accent]")).toHaveAttribute(
    "data-preview-accent",
    "magenta",
  );
  await expect(themes.getByRole("radio", { name: "magenta" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
});

test("the section gallery follows the preview controls and returns keyboard focus", async ({
  page,
}) => {
  await page.goto("/#themes");
  await page.locator("#themes").getByRole("radio", { name: "magenta" }).click();
  const library = page.locator("#section-library");
  await library.scrollIntoViewIfNeeded();
  await expect(library.locator(".themed-frame-flat")).toHaveAttribute(
    "data-preview-accent",
    "magenta",
  );
  const trigger = library.getByRole("button", { name: "Open section gallery" });
  await trigger.click();
  const gallery = page.getByRole("dialog");
  await expect(gallery.getByText(/^01 \/ /)).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(gallery.getByText(/^02 \/ /)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("Platform defaults to dark and an explicit light choice survives navigation and reload", async ({
  page,
}) => {
  const root = page.locator("html");
  await page.goto("/");
  await expect(root).toHaveAttribute("data-theme", "platform");
  await expect(root).toHaveAttribute("data-mode", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(11, 17, 27)");
  await expect(page.locator('.hero-orbit-backdrop [data-layer="gradient"]')).toHaveCSS(
    "background-image",
    /radial-gradient/,
  );
  // The chat preview owns its own orbit artwork.
  await expect(
    page.locator('[data-background-effect="milky-way"]:not([data-slot="chat-window"] *)'),
  ).toHaveCount(0);

  await page.goto("/login");
  await expect(root).toHaveAttribute("data-theme", "platform");
  await expect(root).toHaveAttribute("data-mode", "dark");
  await expect(page.getByRole("button", { name: "Open studio →" })).toHaveCSS(
    "background-color",
    "rgb(118, 224, 235)",
  );

  await page.getByRole("button", { name: "Appearance controls" }).hover();
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.reload();
  await expect(root).toHaveAttribute("data-mode", "light");
  await page.goto("/");
  await expect(root).toHaveAttribute("data-theme", "platform");
  await expect(root).toHaveAttribute("data-mode", "light");
});

test("Portfolio examples scope their appearance to the preview and remove it on back", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Show example 2: Portfolio" }).click();
  await page.getByRole("button", { name: "Preview: Portfolio, yn." }).click();
  await page.getByRole("dialog").locator('a[href="/portfolios/examples/maya-chen"]').click();
  await expect(page).toHaveURL("/portfolios/examples/maya-chen");
  const preview = page.locator('main [data-keep-skip-link][data-portfolio-theme="paper"]');
  await expect(page.locator("html")).toHaveAttribute("data-theme", "platform");
  await expect(preview).toBeVisible();
  await page.goBack();
  await expect(preview).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "platform");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
});

test("the expanded FAQ keeps its full width on hover and tap", async ({ page, isMobile }) => {
  await page.goto("/#questions");
  const card = page.locator('#questions [data-slot="reveal-card"]').first();
  await card.evaluate((node) => node.scrollIntoView({ behavior: "instant", block: "center" }));
  if (isMobile) await card.getByRole("button").tap();
  else await card.hover();
  await expect(card).toHaveAttribute("data-state", "expanded");
  await expect
    .poll(() =>
      card.evaluate((node, touch) => {
        const { left, right, top } = node.getBoundingClientRect();
        if (touch) return left > 0 && right < innerWidth;
        const column = node.closest("section")?.getBoundingClientRect();
        // The fixed section rail can sit above the card. Check the stack inside its lifted edge.
        return (
          column &&
          right > column.right + 2 &&
          document.elementsFromPoint(right - 2, top + 36).includes(node)
        );
      }, isMobile),
    )
    .toBe(true);
});

test("FAQs expand and the layout fits the viewport", async ({ page }) => {
  await page.goto("/");
  const question = page.getByRole("button", {
    name: "Is my site public as soon as I sign up?",
  });
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/New pages and portfolios start private/)).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});
test("portfolio preview stays straight and matches the active theme and accent", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Appearance controls" }).hover();
  await page.getByRole("button", { exact: true, name: "Theme settings" }).click();
  const palettePicker = page.getByRole("group", { name: "Brand palette" });
  await palettePicker.getByText("Emerald", { exact: true }).click();
  await expect(palettePicker.getByRole("radio", { name: "Emerald" })).toBeChecked();
  await page.keyboard.press("Escape");
  const preview = page.locator("#preview .themed-frame");
  await expect(page.locator("#preview")).toHaveCSS("transform", "none");
  for (const mode of ["dark", "light", "dark"] as const) {
    if (mode !== (await page.locator("html").getAttribute("data-mode"))) {
      await page.getByRole("button", { name: "Appearance controls" }).hover();
      await page.getByRole("button", { name: `Switch to ${mode} theme` }).click();
    }
    const color = (role: string) =>
      portfolioColor(page, "data-portfolio-theme", "studio", `--portfolio-${role}-${mode}`);
    const palette = {
      soft: await color("soft"),
      surface: await color("surface"),
      text: await color("text"),
    };
    await expect(preview).toHaveCSS("background-color", palette.surface);
    await expect(preview).toHaveCSS("color", palette.text);
    await expect(preview.locator(":scope > div").first()).toHaveCSS(
      "background-color",
      palette.soft,
    );
    const cvTab = page.getByRole("tab", { exact: true, name: "CV" });
    await expect(cvTab).toHaveCSS("color", palette.text);
    await expect(cvTab).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const previewCv = page.getByRole("button", { name: "Preview your CV" });
    for (const accent of demoAccents) {
      await page.locator("#themes").getByRole("radio", { name: accent }).click();
      const accentColor = await portfolioColor(
        page,
        "data-preview-accent",
        accent,
        `--portfolio-accent-${mode}`,
      );
      await expect(page.locator(".portfolio-demo-intro h2 span")).toHaveCSS("color", accentColor);
      await expect(previewCv).toHaveCSS("background-color", accentColor);
      await expect(previewCv).toHaveCSS("color", palette.surface);
    }
    await cvTab.click();
    await expect(cvTab).toHaveCSS("background-color", palette.soft);
    await expect(cvTab).toHaveCSS("color", palette.text);
    await cvTab.press("Home");
  }
});

test("homepage effects preserve the backdrop and controls in reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const light = page.locator('.hero-orbit-backdrop [data-light="fold"]');
  const copy = page.locator(".hero-orbit-copy > p:not(.eyebrow)");
  await expect(copy).toHaveCSS("animation-name", "hero-orbit-enter");
  await expect(light).toBeAttached();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(copy).toHaveCSS("animation-name", "none");
  await expect(light).toBeAttached();
});

test("feature cards preserve accent glow and controls in reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const card = page.locator('#features [data-slot="reveal-card"]').first();
  await expect(card).toHaveCSS("border-inline-start-width", "3px");
  await expect(card).toHaveCSS("background-image", /linear-gradient/);
  await expect(card.locator('[data-layer="gradient"]')).toHaveCSS(
    "background-image",
    /radial-gradient/,
  );
  const details = card.getByRole("button", {
    name: /details for Create a site that feels like you/,
  });
  await details.focus();
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await details.press("Escape");
  await expect(details).toHaveAttribute("aria-expanded", "false");
});

test.describe("Login over the homepage", () => {
  test.use({ locale: "tr-TR" });

  test("keeps the English homepage language and refresh opens the full page", async ({ page }) => {
    const root = page.locator("html");
    await page.goto("/");
    const opener = page.getByRole("link", { exact: true, name: "Sign in" }).first();
    await opener.click();
    await expect(page).toHaveURL("/login");
    await expect(root).toHaveAttribute("data-theme", "platform");
    await expect(root).toHaveAttribute("data-mode", "dark");
    const dialog = page.getByRole("dialog", { name: "Sign in" });
    await expect(dialog.getByLabel("Email", { exact: true })).toBeVisible();
    await expect(dialog.locator(".login-layout .auth-login")).toBeVisible();
    const artwork = dialog.locator('.login-visual img[src*="portfolio-orbit.webp"]');
    await expect(artwork).toHaveAttribute("alt", "");
    const width = page.viewportSize()?.width ?? 0;
    if (width >= 900) {
      expect(await dialog.evaluate((node) => node.clientWidth)).toBeGreaterThan(800);
    }
    if (width > 760) {
      await expect(artwork).toBeVisible();
    } else {
      await expect(artwork).toBeHidden();
    }
    await expect(dialog.getByRole("heading", { level: 2, name: /Welcome to your/ })).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Privacy Policy" })).toBeVisible();
    expect(
      await dialog.locator(".login-page").evaluate((node) => {
        const viewport = node.parentElement!;
        return viewport.scrollWidth <= viewport.clientWidth;
      }),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL("/");
    await expect(opener).toBeFocused();
    await opener.click();
    await expect(dialog).toBeVisible();
    await page.reload();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator(".login-layout .auth-login")).toBeVisible();
    await expect(page.locator(".login-visual")).toHaveCount(1);
  });
});

test("the Turkish sign-in dialog closes back to the Turkish homepage", async ({ page }) => {
  await page.goto("/tr");
  await page.getByRole("link", { exact: true, name: "Giriş yap" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Giriş yap" });
  await expect(dialog.getByLabel("E-posta", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Kapat" }).click();
  await expect(page).toHaveURL("/tr");
  await expect(dialog).toHaveCount(0);
});
