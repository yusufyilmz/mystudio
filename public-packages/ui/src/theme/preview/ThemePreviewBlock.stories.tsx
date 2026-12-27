import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { themeDemoProps } from "../__mocks__/theme.fixtures";
import { ThemePreviewBlock } from "./ThemePreviewBlock";

const meta = {
  args: themeDemoProps,
  component: ThemePreviewBlock,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  title: "UI/Theme/Preview/Theme Preview Block",
} satisfies Meta<typeof ThemePreviewBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const panels = canvasElement.querySelectorAll<HTMLElement>('[data-slot="card"]');
    await expect(panels).toHaveLength(2);
    for (const panel of panels) {
      await userEvent.hover(panel);
      await expect(panel).not.toHaveAttribute("data-hover", "lift");
    }
    await userEvent.click(canvas.getByRole("radio", { name: "magenta" }));
    await expect(canvasElement.querySelector('[data-preview-accent="magenta"]')).not.toBeNull();
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="grid gap-xl">
      <ThemePreviewBlock {...args} />
      <ThemePreviewBlock {...args} accent={undefined} headingId="without-accent" note={undefined} />
    </div>
  ),
};
