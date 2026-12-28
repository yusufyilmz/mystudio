import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { research } from "../SectionViews.fixtures";
import { SectionGrid } from "./SectionGrid";

const meta = {
  args: research,
  component: SectionGrid,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Section/Section Grid",
} satisfies Meta<typeof SectionGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const item = canvas.getAllByRole("listitem")[0];
    const card = item?.querySelector('[data-slot="card"]');
    if (!card) throw new Error("Missing section item card");
    await userEvent.hover(card);
    await expect(card).toHaveAttribute("data-interaction", "static");
    await expect(getComputedStyle(card).translate).toBe("none");
  },
};
export const Empty: Story = { args: { items: [] } };
export const Gallery: Story = { args: { variant: "gallery" } };
