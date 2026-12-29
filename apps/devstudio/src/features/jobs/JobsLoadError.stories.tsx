import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { PageFrame } from "@mystudio/ui/page-shell";

import { JobsLoadError } from "./JobsLoadError";

const meta = {
  args: { locale: "en", retryHref: "/studio/jobs?tab=tracker" },
  component: JobsLoadError,
  decorators: [
    (Story) => (
      <PageFrame footer={<footer>MyStudio</footer>} header={<header>Studio</header>}>
        <Story />
      </PageFrame>
    ),
  ],
  title: "App/Jobs/Jobs Load Error",
} satisfies Meta<typeof JobsLoadError>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Tracker: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Try again" })).toHaveAttribute(
      "href",
      "/studio/jobs?tab=tracker",
    );
  },
};

export const Turkish: Story = {
  args: { locale: "tr" },
  globals: { viewport: { isRotated: false, value: "phone" } },
};
