import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";

import { PlatformFooter } from "./PlatformFooter";

const meta = {
  args: { action: { href: "/login", signedIn: false }, homePage: true, locale: "en" },
  component: PlatformFooter,
  decorators: [
    (Story, { args }) => (
      <LocaleProvider locale={args.locale} messages={getMessages(args.locale)}>
        <Story />
      </LocaleProvider>
    ),
  ],
  parameters: { layout: "fullscreen" },
  title: "App/Footer/Platform Footer",
} satisfies Meta<typeof PlatformFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Visitor: Story = {
  play: async ({ canvas }) => {
    const footer = within(canvas.getByRole("contentinfo"));
    await expect(footer.getByRole("button", { name: /Switch language/ })).toBeVisible();
    await expect(footer.getByRole("button", { name: "Customize appearance" })).toBeVisible();
  },
};
export const TurkishMember: Story = {
  args: {
    action: { href: "/studio", signedIn: true },
    homePage: false,
    locale: "tr",
    saveLocaleAction: async () => ({ saved: true }),
  },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas }) => {
    const footer = within(canvas.getByRole("contentinfo"));
    await expect(footer.getByRole("button", { name: /Dili değiştir/ })).toBeVisible();
    await expect(footer.getByRole("button", { name: "Görünümü özelleştir" })).toBeVisible();
  },
};
