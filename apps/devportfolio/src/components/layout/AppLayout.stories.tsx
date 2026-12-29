import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";

import ErrorPage from "@/app/error";
import NotFound from "@/app/not-found";

import { AppLayout } from "./AppLayout";

const reset = fn();

const meta = {
  args: {
    children: <h1>MyDevPortfolio</h1>,
    embed: true,
    locale: "en",
    studioOrigin: "https://studio.example.test",
  },
  component: AppLayout,
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <LocaleProvider locale={args.locale} messages={getMessages(args.locale)}>
      <AppLayout {...args} />
    </LocaleProvider>
  ),
  title: "Devportfolio/Layout/App Layout",
} satisfies Meta<typeof AppLayout>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Platform: Story = {};
export const MissingExample: Story = {
  args: { children: <NotFound />, locale: "tr" },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("main")).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Sayfa Bulunamadı" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Ana sayfaya git" })).toHaveAttribute(
      "href",
      "/tr",
    );
  },
};
export const FailedRead: Story = {
  args: { children: <ErrorPage reset={reset} /> },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));
    await expect(reset).toHaveBeenCalled();
  },
};
