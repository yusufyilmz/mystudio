import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { TrelloCreateView } from "./TrelloCreateView";

const meta = {
  args: { locale: "en" },
  component: TrelloCreateView,
  title: "App/Trello/Trello Create View",
} satisfies Meta<typeof TrelloCreateView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Connected: Story = {
  args: { action: fn(async () => ({ status: "idle" as const })) },
};

export const Disconnected: Story = {
  args: { locale: "tr" },
  globals: { viewport: { isRotated: false, value: "phone" } },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Trello panosu oluştur" }),
    ).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Tüm panolar" })).toHaveAttribute(
      "href",
      "/studio/trello",
    );
  },
};
