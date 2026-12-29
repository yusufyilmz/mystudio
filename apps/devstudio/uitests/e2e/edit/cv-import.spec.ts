import { extractedCv } from "@internal/assistant/cv-import-fixture";

import { openEditor, selectEditorSection } from "../support/editor";
import { expect, test } from "../support/fixture-owners";
import { confirmPublication } from "../support/publication";
import { expectSignedOutDenial, mockCvActions } from "../support/server-actions";

test("owner reviews a CV, cancels safely, applies edits and explicitly saves before publishing", async ({
  page,
  seedOwner,
}) => {
  const owner = await seedOwner("cv-importer");
  let requests = 0;
  await mockCvActions(page, () =>
    ++requests === 1
      ? { error: "CV processing is temporarily unavailable.", ok: false, status: 503 }
      : { result: extractedCv },
  );
  await page.goto(`/${owner.username}/edit`);
  await openEditor(page);
  await page.getByRole("button", { name: "Continue to CV import" }).click();
  await page.getByLabel("Your CV file").setInputFiles({
    buffer: Buffer.from("%PDF-1.7\nFictional CV"),
    mimeType: "application/pdf",
    name: "sample.pdf",
  });
  await expect(page.getByRole("button", { name: "Process CV" })).toBeDisabled();
  await page.getByLabel("Send this CV to OpenAI").check();
  await page.getByRole("button", { name: "Process CV" }).click();
  await expect(page.locator(".cv-import-panel [role=alert]")).toContainText(
    "temporarily unavailable",
  );
  await page.getByRole("button", { name: "Process CV" }).click();
  await expect(page.getByRole("textbox", { exact: true, name: "Full name" })).toHaveValue(
    "Alex Rivera",
  );
  await page.getByRole("button", { name: "Cancel import" }).click();
  await page.getByRole("button", { name: "Skip for now" }).click();
  await expect(page.getByRole("textbox", { exact: true, name: "Full name" })).toHaveValue(
    "CV Import Owner",
  );
  await page.getByRole("button", { exact: true, name: "Back" }).click();
  await page.getByLabel("Your CV file").setInputFiles({
    buffer: Buffer.from("%PDF-1.7\nFictional CV"),
    mimeType: "application/pdf",
    name: "sample.pdf",
  });
  await page.getByLabel("Send this CV to OpenAI").check();
  await page.getByRole("button", { name: "Process CV" }).click();
  await expect(page.getByRole("textbox", { exact: true, name: "Full name" })).toHaveValue(
    "Alex Rivera",
  );
  await page.getByRole("textbox", { exact: true, name: "Full name" }).fill("Alex Reviewed");
  await page.getByLabel("Replace Projects", { exact: true }).uncheck();
  await page.getByRole("button", { name: "Apply reviewed details to draft" }).click();
  await expect(page.getByText("Applied to your draft.", { exact: false })).toBeVisible();
  expect((await page.request.get(`/${owner.username}`)).status()).toBe(404);
  await page.getByRole("button", { name: "Continue to details" }).click();
  await expect(page.getByRole("textbox", { exact: true, name: "Full name" })).toHaveValue(
    "Alex Reviewed",
  );
  await page.getByRole("button", { name: "Review draft" }).click();
  await page.getByRole("button", { name: "Save private draft" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved privately." })).toContainText(
    "Saved privately.",
  );
  await page.reload();
  await openEditor(page);
  await expect(page.getByRole("textbox", { exact: true, name: "Full name" })).toHaveValue(
    "Alex Reviewed",
  );
  await selectEditorSection(page, "Publishing");
  await expect(page.getByText("Your saved draft is private until you publish it.")).toBeVisible();
  await confirmPublication(page);
  await expectSignedOutDenial(page, "cvImportExtractAction");
  await page.goto(`/${owner.username}`);
  await expect(page.getByRole("heading", { name: /Alex Reviewed/ }).first()).toBeVisible();
  await expect(page.getByText("Example Studio", { exact: true }).first()).toBeVisible();
  expect((await page.request.get(`/${owner.username}/cv.pdf`)).status()).toBe(200);
});

test("CV import consent has a visible unchecked boundary", async ({ page, seedOwner }) => {
  const owner = await seedOwner("cv-importer");
  await page.goto(`/${owner.username}/edit`);
  await openEditor(page);
  await page.getByRole("button", { name: "Continue to CV import" }).click();
  const consent = page.getByRole("checkbox", { name: /Send this CV to OpenAI/ });
  await expect(consent).toBeEnabled();
  await expect(consent).not.toBeChecked();
  const expectedBorder = await consent.evaluate((control) => {
    const sample = document.createElement("span");
    sample.style.color = "var(--muted-foreground)";
    control.append(sample);
    const color = getComputedStyle(sample).color;
    sample.remove();
    return color;
  });
  await expect(consent).toHaveCSS("border-top-color", expectedBorder);
  await expect(consent).toHaveCSS("border-top-width", "1px");
  await consent.check();
  await expect(consent).toBeChecked();
});
