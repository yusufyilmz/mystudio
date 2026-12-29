import { expect, test } from "@playwright/test";

import { signInAs } from "../support/fixture-owners";

test("the original owner can moderate testimonials on desktop and at a narrow width", async ({
  page,
  context,
}, info) => {
  // biome-ignore lint/suspicious/noSkippedTests: The single original-owner fixture is shared across projects. This test checks both widths.
  test.skip(info.project.name !== "desktop-chromium", "Both widths use the same review queue.");
  await page.goto("/studio/reviews");
  await expect(page).toHaveURL(/\/login/);

  await signInAs(context, {
    email: "owner@example.test",
    ownerId: "11111111-1111-4111-8111-111111111119",
  });
  await page.goto("/studio/reviews");
  await expect(page).toHaveURL(/\/yusufyilmz\/edit\?tab=reviews$/);
  await page.getByRole("button", { exact: true, name: "Edit" }).click();
  const queue = page.getByRole("region", { name: "Testimonial reviews" });
  await expect(queue.getByText("2 pending")).toBeVisible();

  await page.setViewportSize({ height: 844, width: 390 });
  const approve = queue.getByRole("button", { name: "Approve testimonial from Alex Example" });
  await page.route("**/yusufyilmz/edit?tab=reviews", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );
  await approve.click();
  await expect(queue.getByRole("alert")).toHaveText("Couldn’t save your decision. Try again.");
  await page.unroute("**/yusufyilmz/edit?tab=reviews");

  await approve.click();
  await expect(queue.getByText("1 pending")).toBeVisible();
  const toast = page.locator('[data-slot="notification-viewport"]');
  await expect(toast.getByText("Testimonial approved.")).toBeVisible();
  await toast.getByRole("button", { name: "Dismiss" }).click();
  await expect(toast.getByText("Testimonial approved.")).toBeHidden();
  await queue.getByRole("button", { name: "Reject testimonial from Sam Example" }).click();
  await expect(queue.getByText("You’re all caught up")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { exact: true, name: "Edit" }).click();
  await expect(queue.getByText("0 pending")).toBeVisible();

  await context.clearCookies();
  await page.goto("/yusufyilmz", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("Alex supplied a fictional testimonial.")).toBeVisible();
  await expect(page.getByText("Sam supplied a fictional testimonial.")).toHaveCount(0);
});
