import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";
import { PageFrame } from "@mystudio/ui/page-shell";

import StudioLoading from "./StudioLoading";

const meta = {
  component: StudioLoading,
  decorators: [
    (Story) => (
      <PageFrame footer={<footer>MyStudio</footer>} header={<header>Studio</header>}>
        <Story />
      </PageFrame>
    ),
  ],
  title: "App/States/Studio Loading",
} satisfies Meta<typeof StudioLoading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Loading Studio…");
    await expect(status.closest('[aria-busy="true"]')).toBeNull();
  },
};

export const Turkish: Story = {
  decorators: [
    (Story) => (
      <LocaleProvider locale="tr" messages={getMessages("tr")}>
        <Story />
      </LocaleProvider>
    ),
  ],
  globals: { viewport: { isRotated: false, value: "phone" } },
};
