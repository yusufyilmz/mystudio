import { openEditor, selectEditorSection } from "../support/editor";
import { expect, test } from "../support/fixture-owners";
import { confirmPublication } from "../support/publication";
import { expectSignedOutDenial } from "../support/server-actions";

test("owner can inspect private and public knowledge from the latest saved revision", async ({
  page,
  seedOwner,
}) => {
  const owner = await seedOwner("ai");
  await page.goto(`/${owner.username}/edit`);
  await openEditor(page);
  await selectEditorSection(page, "AI profile");
  await expect(
    page.getByText("Your portfolio is private. No public AI knowledge is available."),
  ).toBeVisible();
  await page.getByLabel("Show private owner knowledge").check();
  await expect(page.locator(".ai-profile-json")).toContainText("Confidential project");
  await selectEditorSection(page, "Profile");
  await page.getByRole("textbox", { exact: true, name: "Full name" }).fill("Alex Updated");
  await page.getByRole("button", { exact: true, name: "Save changes" }).click();
  await confirmPublication(page);
  await expect(page.getByRole("status").filter({ hasText: "Saved privately." })).toBeVisible();
  await selectEditorSection(page, "AI profile");
  await expect(page.locator(".ai-profile-json")).toContainText("Alex Updated");
  const knowledge = JSON.parse((await page.locator(".ai-profile-json").textContent()) ?? "{}");
  expect(knowledge.audience).toBe("public");
  expect(knowledge.source.revision).toBe(2);
  expect(knowledge.sections.some((section: { id: string }) => section.id === "experience")).toBe(
    false,
  );
  expect(JSON.stringify(knowledge)).not.toContain("Confidential project");
  await expectSignedOutDenial(page, "profileKnowledgeAction");
  await page.goto(`/${owner.username}`);
  await expect(page.getByRole("link", { name: "Portfolio assistant" })).toHaveCount(0);
});
