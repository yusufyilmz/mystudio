import { expect, test } from "@playwright/test";

test("shared semantic utilities resolve the active palette in both color modes", async ({
  page,
}) => {
  await page.goto("/studio-engineer");
  const skill = page.locator('[data-slot="reveal-card"] [data-slot="tag"]').first();
  await expect(skill).toHaveCSS("display", "flex");
  await expect(skill).toHaveCSS("padding-left", "8px");
  for (const mode of ["dark", "light"]) {
    if (mode === "light") {
      await page.getByRole("button", { name: "Appearance controls" }).hover();
      await page.getByRole("button", { name: "Switch to light theme" }).click();
    }
    await expect(page.locator("html")).toHaveAttribute("data-mode", mode);
    const colors = await skill.evaluate((node) => {
      const probe = document.createElement("span");
      probe.style.cssText = "color:var(--foreground);background-color:var(--muted)";
      node.append(probe);
      const { color, backgroundColor } = getComputedStyle(probe);
      probe.remove();
      return { backgroundColor, color };
    });
    await expect(skill).toHaveCSS("color", colors.color);
    await expect(skill).toHaveCSS("background-color", colors.backgroundColor);
  }
});
