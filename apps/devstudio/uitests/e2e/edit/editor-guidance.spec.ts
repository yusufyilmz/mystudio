import { openDraftTools, openEditor } from "../support/editor";
import { expect, test } from "../support/fixture-owners";
import { trackProfileSaves } from "../support/server-actions";

test("checklist follows draft changes and history stays local until save", async ({
  page,
  seedOwner,
}) => {
  const owner = await seedOwner("guidance");
  const saves = await trackProfileSaves(page);
  await page.goto(`/${owner.username}/edit`);
  await openEditor(page);
  const summary = page.getByRole("textbox", { exact: true, name: "Short introduction" });
  const original = await summary.inputValue();
  await summary.fill("");
  await openDraftTools(page);
  await page.getByText(/Portfolio checklist/).click();
  const item = page
    .getByRole("listitem")
    .filter({ has: page.getByRole("button", { exact: true, name: "Edit Short introduction" }) });
  await expect(item).not.toHaveAttribute("data-complete");
  await page.getByRole("button", { exact: true, name: "Undo draft change" }).click();
  await expect(summary).toHaveValue(original);
  await expect(item).toHaveAttribute("data-complete", "true");
  await page.getByRole("button", { exact: true, name: "Redo draft change" }).click();
  await expect(summary).toHaveValue("");
  await page.getByRole("button", { exact: true, name: "Edit Short introduction" }).click();
  await expect(summary).toBeFocused();
  expect(saves()).toBe(0);
  await summary.fill("A clear introduction.");
  await expect(page.getByRole("button", { exact: true, name: "Redo draft change" })).toBeDisabled();
  await page.getByRole("button", { exact: true, name: "Save changes" }).click();
  await expect(page.getByText("All changes saved", { exact: true })).toContainText(
    "All changes saved",
  );
  await expect(page.getByRole("button", { exact: true, name: "Undo draft change" })).toBeDisabled();
  await page.reload();
  await openEditor(page);
  await expect(summary).toHaveValue("A clear introduction.");
});
