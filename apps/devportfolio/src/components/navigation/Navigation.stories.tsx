import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";

import { Navigation } from "./Navigation";

const meta = {
  component: Navigation,
  parameters: { layout: "fullscreen" },
  title: "Devportfolio/Navigation",
} satisfies Meta<typeof Navigation>;
export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = { args: { locale: "en" } };
export const Turkish: Story = {
  args: { locale: "tr" },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Tema seç" });
    await userEvent.click(trigger);
    await waitFor(async () =>
      expect(await screen.findByRole("menuitemradio", { name: "Kâğıt" })).toBeVisible(),
    );
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};
export const Sample: Story = {
  args: { locale: "en", pathname: "/examples/maya-chen" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Examples" })).toHaveAttribute(
      "href",
      "/#examples",
    );
  },
};
