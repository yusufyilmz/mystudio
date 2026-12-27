import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { EasyBuilderStudy } from "./EasyBuilderStudy";

const meta = {
  component: EasyBuilderStudy,
  id: "studio-pageforge-easy-builder",
  parameters: { layout: "fullscreen", pageCanvas: true },
  title: "PageForge/Templates/Easy Builder",
} satisfies Meta<typeof EasyBuilderStudy>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Start here for an unassisted study. No scripted clicks or hints. */
export const TryIt: Story = {};

export const EditAndUndo: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "A restaurant menu" }));
    const suggestions = within(await canvas.findByRole("region", { name: "Suggested for you" }));
    await userEvent.click(suggestions.getByRole("link", { name: /Olive & Ember/ }));
    const title = await canvas.findByRole("textbox", { name: "Site name" });
    await userEvent.clear(title);
    await userEvent.type(title, "Juniper Table");
    await userEvent.click(canvas.getByRole("radio", { name: "Mono" }));
    await userEvent.click(canvas.getByRole("button", { name: "Create private draft" }));
    const page = within(await canvas.findByRole("region", { name: "Page canvas" }));
    await expect(await page.findByText("Juniper Table", { selector: "header *" })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Mono" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await userEvent.click(canvas.getByRole("radio", { name: "Fresh" }));
    await expect(canvas.getByRole("radio", { name: "Fresh" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      await page.findByRole("img", { name: "Charred plums and cream on a plate" }),
    );
    await userEvent.click(await body.findByRole("button", { name: "Sample hearth" }));
    await expect(await page.findByRole("img", { name: "Sample hearth" })).toBeVisible();
    await userEvent.click(page.getByText("Fire, olive oil and whatever came in this morning."));
    const input = await body.findByRole("textbox", { name: "Heading" });
    await userEvent.clear(input);
    await userEvent.type(input, "Our kitchen{Enter}");
    await expect(await page.findByText("Our kitchen")).toBeVisible();
    const tabs = canvasElement.querySelector("[data-simple-tabs]");
    const narrow = tabs && tabs.getBoundingClientRect().width > 0;
    if (narrow) await userEvent.click(canvas.getByRole("button", { name: "Sections" }));
    const sections = within(canvas.getByRole("region", { name: "Sections" }));
    await userEvent.click(sections.getByRole("button", { name: "Edit Our kitchen" }));
    const panel = within(canvas.getByRole("region", { name: "Section options" }));
    await userEvent.click(panel.getByRole("button", { name: "Ask AI about this heading" }));
    await userEvent.type(
      panel.getByRole("textbox", { name: "What should this heading say?" }),
      "Make it welcoming",
    );
    await userEvent.click(panel.getByRole("button", { name: "Three versions" }));
    await expect(await panel.findAllByText("Now")).toHaveLength(3);
    await expect(panel.getAllByText("Suggested")).toHaveLength(3);
    const [first] = panel.getAllByRole("button", { name: "Use this" });
    if (!first) throw new Error("Missing first suggestion");
    await userEvent.click(first);
    await expect(panel.getByRole("textbox", { name: "Heading" })).toHaveValue(
      "A seat at our table",
    );
    await userEvent.click(panel.getByRole("button", { name: "Undo" }));
    if (narrow) await userEvent.click(canvas.getByRole("button", { name: "Preview" }));
    await expect(await page.findByText("Our kitchen")).toBeVisible();
  },
};
