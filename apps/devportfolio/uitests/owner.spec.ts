import { expect, fixtureUrl, portfolioUrl, signInAs, test } from "./fixtures";

test("finishes a private starter and returns to the same draft", async ({
  context,
  page,
  seedOwner,
}, info) => {
  const owner = await seedOwner("starter");
  await signInAs(context, owner);
  await page.goto("/start?layout=designer");
  await expect(page).toHaveURL(/\/setup\?layout=designer$/);
  const frame = page.locator("main#page-content").locator("..");
  await expect(frame.locator(":scope > div > header")).toBeVisible();
  await expect(frame.locator(":scope > footer")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await page.getByLabel("Full name").fill("Alex Example");
  await page.getByLabel("Professional title").fill("Design systems specialist");
  await page.getByLabel("Username", { exact: true }).fill(owner.username);
  await page.getByRole("button", { name: "Save private draft" }).click();
  await expect(page).toHaveURL(`${portfolioUrl}/${owner.username}/edit`);
  await expect(frame.locator(":scope > div > header")).toHaveCount(0);
  await expect(frame.locator(":scope > footer")).toHaveCount(0);
  await page.goto("/start");
  await expect(page).toHaveURL(`${portfolioUrl}/${owner.username}/edit`);
  await expect(page.getByRole("textbox", { exact: true, name: "Full name" })).toHaveValue(
    "Alex Example",
  );
  await page.screenshot({ path: info.outputPath("private-editor.png") });
  const pdf = await page.request.get(`/api/cv?profileId=${owner.profileId}`);
  await expect(pdf).toBeOK();
  expect(pdf.headers()["cache-control"]).toContain("no-store");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("refuses a second owner's URL and private PDF", async ({
  context,
  page,
  request,
  seedOwner,
}) => {
  const first = await seedOwner("publication", { document: { name: "First private fixture" } });
  const other = await seedOwner("publication");
  const url = `/api/cv?profileId=${first.profileId}`;
  expect((await request.get(url)).status()).toBe(403);
  await signInAs(context, other);
  const response = await page.goto(`/${first.username}/edit`);
  expect(response?.status()).toBe(404);
  expect(await response?.text()).not.toContain("First private fixture");
  await expect(page.getByRole("textbox", { exact: true, name: "Full name" })).toHaveCount(0);
  expect((await page.request.get(url)).status()).toBe(404);
});

test("retries a failed setup read in place and preserves edits when sign-out is cancelled", async ({
  context,
  page,
  request,
  seedOwner,
}) => {
  const owner = await seedOwner("starter");
  await signInAs(context, owner);
  await expect(
    await request.post(`${fixtureUrl}/__test/profile-reads/${owner.profileId}/fail-once`),
  ).toBeOK();
  await page.goto("/setup?layout=designer&lang=en");
  const main = page.locator("main#page-content");
  const frame = main.locator("..");
  const header = frame.locator(":scope > div > header");
  const footer = frame.locator(":scope > footer");
  await expect(
    main.getByRole("heading", { level: 1, name: "We couldn’t load this page" }),
  ).toBeVisible();
  await header.evaluate((element) => {
    element.dataset.navigationProbe = "header";
  });
  await footer.evaluate((element) => {
    element.dataset.navigationProbe = "footer";
  });
  await main.getByRole("button", { name: "Try again" }).press("Enter");
  await expect(
    main.getByRole("heading", { level: 1, name: "Create your portfolio" }),
  ).toBeVisible();
  await expect(header).toHaveAttribute("data-navigation-probe", "header");
  await expect(footer).toHaveAttribute("data-navigation-probe", "footer");
  await expect(main.getByRole("button", { name: "Designer" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  const name = main.getByLabel("Full name");
  const signOut = main.getByRole("button", { name: "Sign out" });
  await name.fill("Alex Draft");
  page.once("dialog", (dialog) => dialog.dismiss());
  await signOut.click();
  await expect(name).toHaveValue("Alex Draft");

  await header.getByRole("button", { name: /Switch language/ }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("menuitemradio", { name: "Türkçe" }).click();
  await expect(page).toHaveURL(/\/setup\?layout=designer&lang=tr$/);
  await main.getByRole("button", { name: "Kurtarılan taslağı geri yükle" }).click();
  await expect(main.getByLabel("Ad soyad")).toHaveValue("Alex Draft");
  await expect(main.getByRole("button", { name: "Tasarımcı" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  page.once("dialog", (dialog) => dialog.accept());
  const post = page.waitForRequest(
    (candidate) => new URL(candidate.url()).pathname === "/logout" && candidate.method() === "POST",
  );
  await main.getByRole("button", { name: "Çıkış yap" }).click();
  await post;
  await expect(page).toHaveURL(`${portfolioUrl}/`);
  await page.goto("/start");
  await expect(page).toHaveURL(/\/login$/);
});
