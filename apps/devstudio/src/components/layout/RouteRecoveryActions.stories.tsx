import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";

import ErrorRoute from "@/app/error";
import NotFoundRoute from "@/app/not-found";

import { RouteRecoveryActions } from "./RouteRecoveryActions";

const meta = {
  args: { labels: { goBack: "Go Back", goHome: "Go Home" } },
  component: RouteRecoveryActions,
  parameters: { layout: "fullscreen", pageCanvas: true },
  tags: ["autodocs"],
  title: "Apps/MyStudio/Layout/Route Recovery Actions",
} satisfies Meta<typeof RouteRecoveryActions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="flex gap-xs p-md">
      <RouteRecoveryActions {...args} />
    </div>
  ),
};

export const ServerError: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Internal Server Error");
    await expect(canvas.getByRole("button", { name: "Go Home" })).toBeVisible();
    await expect(canvas.getByRole("region").clientHeight).toBe(
      canvas.getByRole("main").clientHeight,
    );
  },
  render: () => (
    <LocaleProvider locale="en">
      <ErrorRoute />
    </LocaleProvider>
  ),
};

export const MissingRoute: Story = {
  play: async ({ canvas }) => {
    const main = canvas.getByRole("main");
    await expect(canvas.getByRole("status")).toHaveTextContent("404 hatası");
    await expect(canvas.getByRole("button", { name: "Geri dön" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Ana sayfaya git" })).toHaveAttribute(
      "href",
      "/",
    );
    await expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
    await expect(canvas.getByRole("region").clientHeight).toBe(main.clientHeight);
  },
  render: () => (
    <div className="mx-auto w-80 max-w-full" lang="tr">
      <LocaleProvider locale="tr" messages={getMessages("tr")}>
        <NotFoundRoute />
      </LocaleProvider>
    </div>
  ),
};
