import { mockAssistantActions } from "../support/assistant-actions";
import { openEditor, selectEditorSection } from "../support/editor";
import { expect, readFixtureProfile, test } from "../support/fixture-owners";
import { expectSignedOutDenial } from "../support/server-actions";

test("owner reviews AI suggestions before changing a draft and can undo without saving", async ({
  page,
  seedOwner,
}) => {
  const owner = await seedOwner("ai");
  const original = (await readFixtureProfile(page.request, owner)).document.title;
  const assistant = await mockAssistantActions(page, () => ({
    changes: [{ field: "title", reason: "Your requested role", value: '"Frontend engineer"' }],
    summary: "A clearer role",
  }));
  await page.goto(`/${owner.username}/edit`);
  await openEditor(page);
  await selectEditorSection(page, "AI assistant");
  await page.getByLabel("What would you like to change?").fill("Shorten my title");
  await page.getByRole("button", { exact: true, name: "Generate proposal" }).click();
  await expect(page.getByText("A clearer role", { exact: true })).toBeVisible();
  expect(assistant.saves).toBe(0);
  await page.getByText("Compare before and after", { exact: true }).click();
  await expect(page.locator(".ai-profile-json").last()).toContainText("Frontend engineer");
  await page.getByRole("button", { exact: true, name: "Accept all proposed changes" }).click();
  await page.getByRole("button", { exact: true, name: "Apply selected changes to draft" }).click();
  await expect(page.getByText(/Applied to your draft/)).toBeVisible();
  expect(assistant.saves).toBe(0);
  expect((await readFixtureProfile(page.request, owner)).document.title).toBe(original);
  await page.getByRole("button", { exact: true, name: "Undo AI changes" }).click();
  await selectEditorSection(page, "Profile");
  await expect(page.getByRole("textbox", { exact: true, name: "Professional title" })).toHaveValue(
    original,
  );
  await expectSignedOutDenial(page, "assistantStatusAction");
});
