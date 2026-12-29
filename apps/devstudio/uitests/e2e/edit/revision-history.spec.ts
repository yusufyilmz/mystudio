import { openEditor, selectEditorSection } from "../support/editor";
import { expect, test } from "../support/fixture-owners";
import { trackProfileSaves } from "../support/server-actions";

test("owner edits field choices and opens revision history without autosave", async ({
  page,
  seedOwner,
}) => {
  const owner = await seedOwner("assistant-tools");
  const saves = await trackProfileSaves(page);
  await page.goto(`/${owner.username}/edit`);
  await openEditor(page);
  await selectEditorSection(page, "Field visibility");
  await page.getByRole("checkbox", { name: "Include email on website" }).uncheck();
  await expect(page.getByRole("checkbox", { name: "Include email on cv" })).toBeChecked();
  await page.getByRole("checkbox", { name: "Include phone on cv" }).uncheck();
  await selectEditorSection(page, "PDF");
  await expect(
    page.getByRole("checkbox", { exact: true, name: "Include phone" }),
  ).not.toBeChecked();
  await selectEditorSection(page, "Revision history");
  // Revision reads are server actions now; a route mock cannot stand in for them. Their behavior is
  // covered by services/profile-history/history.test.ts, and the restore flow needs a seeded fixture.
  expect(saves()).toBe(0);
});
