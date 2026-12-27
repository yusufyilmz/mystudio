import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, within } from "storybook/test";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";
import { ProfileMenu } from "@mystudio/ui/profile-menu";

import { PlatformHeader } from "./PlatformHeader";

const meta = {
  args: { locale: "en" },
  component: PlatformHeader,
  decorators: [
    (Story, { args }) => (
      <LocaleProvider locale={args.locale} messages={getMessages(args.locale)}>
        <Story />
      </LocaleProvider>
    ),
  ],
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  title: "App/Header/Platform Header",
} satisfies Meta<typeof PlatformHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Visitor: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/login");
  },
};

export const SignedInHome: Story = {
  args: {
    accountMenu: (
      <ProfileMenu
        groups={[{ id: "studio", items: [{ href: "/studio", label: "My studio" }] }]}
        initials="AR"
        name="Alex Rivera"
      />
    ),
    homeAction: { href: "/studio", signedIn: true },
    onSearch: fn(),
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.queryByRole("link", { name: "Sign in" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: /Profile menu/ }));
    await expect(
      await within(canvasElement.ownerDocument.body).findByRole("menuitem", { name: "My studio" }),
    ).toHaveAttribute("href", "/studio");
    await userEvent.keyboard("{Escape}");
  },
};

export const Turkish: Story = {
  args: {
    homeAction: { href: "/login", signedIn: false },
    locale: "tr",
    onSearch: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Görünüm denetimleri" });
    await userEvent.click(trigger);
    await expect(canvas.getByRole("button", { name: /Dili değiştir/ })).toBeVisible();
    await expect(canvas.getAllByRole("button", { name: /temaya geç/ })[0]).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(canvas.getByRole("button", { name: "Bölüm örneklerini filtrele" }));
    await userEvent.keyboard("timeline{Enter}");
    await expect(args.onSearch).toHaveBeenCalledWith("timeline");
    await userEvent.click(canvas.getByRole("button", { name: "Aramayı kapat" }));
  },
};

export const OnSignInScreen: Story = {
  args: { hideAction: true },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link", { name: "Sign in" })).toBeNull();
  },
};
