import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { LegalPage } from "./LegalPage";

const meta = {
  args: { policy: "privacy" },
  component: LegalPage,
  decorators: [(Story) => <Story />],
  parameters: { layout: "fullscreen", pageCanvas: true },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { level: 1 });
    await expect(heading).toHaveAttribute("id", "legal-heading");
    const section = canvas.getByRole("region", { name: heading.textContent ?? "" });
    await expect(section).toHaveAttribute("data-split-layout", "aside-left");
    await expect(section).toHaveAttribute("data-layout", "landing");
    await expect(heading.closest("[data-heading-layout]")).toHaveStyle({
      position: window.matchMedia("(min-width: 48rem)").matches ? "sticky" : "relative",
    });
    await expect(canvas.getByRole("link", { name: "yilmazyu@gmail.com" })).toBeVisible();
  },
  title: "App/Platform/Legal/Legal Page",
} satisfies Meta<typeof LegalPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Privacy: Story = {};
export const Terms: Story = { args: { policy: "terms" } };
export const TurkishPrivacy: Story = { args: { locale: "tr" } };
export const TurkishTerms: Story = {
  args: { locale: "tr", policy: "terms" },
  globals: { viewport: { value: "phone" } },
};
