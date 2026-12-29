import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import PlatformError from "@/app/(platform)/error";
import PlatformNotFound from "@/app/(platform)/not-found";

import { PlatformFrame } from "./PlatformFrame";

const meta = {
  args: { action: { href: "/login", signedIn: false }, locale: "en" },
  component: PlatformFrame,
  parameters: { layout: "fullscreen" },
  title: "App/Layout/Platform Frame",
} satisfies Meta<typeof PlatformFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MissingExample: Story = {
  args: { children: <PlatformNotFound /> },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("banner")).toBeVisible();
    await expect(canvas.getByRole("main").firstElementChild).toHaveAttribute(
      "data-variant",
      "not-found",
    );
    await expect(canvas.getByRole("contentinfo")).toBeVisible();
  },
};

const retry = fn();
export const LoadError: Story = {
  args: { children: <PlatformError retry={retry} /> },
  play: async ({ canvas, userEvent }) => {
    const tryAgain = canvas.getByRole("button", { name: "Try again" });
    await expect(tryAgain).toBeVisible();
    await userEvent.click(tryAgain);
    await expect(retry).toHaveBeenCalled();
  },
};
