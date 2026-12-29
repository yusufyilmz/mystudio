import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { PlatformFooter } from "./PlatformFooter";

const meta = {
  args: { locale: "en", studioOrigin: "https://studio.example.test" },
  component: PlatformFooter,
  parameters: { layout: "fullscreen" },
  title: "Devportfolio/Navigation/Platform Footer",
} satisfies Meta<typeof PlatformFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = {};
export const TurkishPhone: Story = {
  args: { locale: "tr" },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Ana sayfa" })).toHaveAttribute("href", "/tr");
    await expect(canvas.getByRole("link", { name: "Örnekler" })).toHaveAttribute(
      "href",
      "/tr#examples",
    );
  },
};
