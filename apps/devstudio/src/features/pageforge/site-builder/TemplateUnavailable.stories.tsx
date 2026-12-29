import type { Meta, StoryObj } from "@storybook/react-vite";

import { TemplateUnavailable } from "./TemplateUnavailable";

const meta = {
  args: { locale: "en" },
  component: TemplateUnavailable,
  title: "PageForge/Site Builder/Template Unavailable",
} satisfies Meta<typeof TemplateUnavailable>;
export default meta;
type Story = StoryObj<typeof meta>;

export const RetiredTemplate: Story = {};
export const NarrowTurkish: Story = {
  args: { locale: "tr" },
  globals: { viewport: { isRotated: false, value: "mobile1" } },
};
