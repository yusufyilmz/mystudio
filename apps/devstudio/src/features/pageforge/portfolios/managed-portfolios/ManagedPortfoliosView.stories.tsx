import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { ManagedPortfoliosView } from "./ManagedPortfoliosView";

const meta = {
  args: {
    createAction: fn(async () => ({ id: "00000000-0000-4000-8000-000000000001" })),
    locale: "en",
    page: 0,
    result: { hasNext: false, ok: true, portfolios: [] },
  },
  component: ManagedPortfoliosView,
  title: "PageForge/Portfolios/Managed Portfolios/Managed Portfolios View",
} satisfies Meta<typeof ManagedPortfoliosView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "No temporary portfolios yet" }),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Create a portfolio" })).toBeEnabled();
  },
};

export const Failed: Story = {
  args: { locale: "tr", page: 2, result: { ok: false } },
  globals: { viewport: { isRotated: false, value: "phone" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("Portföyler yüklenemedi");
    await expect(canvas.getByRole("link", { name: "Önceki sayfa" })).toHaveAttribute(
      "href",
      "?page=1",
    );
  },
};
