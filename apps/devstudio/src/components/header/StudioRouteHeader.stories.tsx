import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { getMessages, type Locale } from "@internal/config/i18n";
import { Brand } from "@mystudio/ui/brand";
import { PageHeader } from "@mystudio/ui/header";
import { LocaleProvider } from "@mystudio/ui/locale";

import { PageLanguage } from "@/components/page-language/PageLanguage";
import { studioLayoutLabels } from "@/lib/i18n/labels";

function studioArgs(locale: Locale, withSites = true, path = "/studio") {
  const copy = studioLayoutLabels(
    locale,
    withSites ? [{ href: "/studio/sites", label: getMessages(locale).studio.shell.sites }] : [],
  );
  return {
    brand: <Brand aria-label="MyStudio" className="max-lg:[&>span]:hidden" href={copy.homeHref} />,
    language: (
      <PageLanguage compact locale={locale} saveLocaleAction={async () => ({ saved: true })} />
    ),
    navigation: {
      items: copy.links.map((link) => ({ ...link, current: link.href === path })),
      label: copy.labels.navigation,
    },
  };
}

const meta = {
  args: {
    profileMenu: {
      groups: [{ id: "account", items: [{ href: "/studio/account", label: "Account" }] }],
      initials: "AR",
      name: "Alex Rivera",
    },
    signedIn: true,
    ...studioArgs("en"),
    context: "studio",
    theme: true,
  },
  component: PageHeader,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  title: "App/Header/Studio Route Header",
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithSites: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("banner")).toHaveAttribute("data-context", "studio");
    await expect(canvas.getByRole("link", { name: "Workspace" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
};

export const SitesCurrent: Story = {
  args: studioArgs("en", true, "/studio/sites"),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Sites" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(canvas.getByRole("link", { name: "Workspace" })).not.toHaveAttribute(
      "aria-current",
    );
  },
};

export const WithoutSiteBuilder: Story = { args: studioArgs("en", false) };

export const Turkish: Story = {
  args: studioArgs("tr"),
  decorators: [
    (Story) => (
      <LocaleProvider locale="tr" messages={getMessages("tr")}>
        <Story />
      </LocaleProvider>
    ),
  ],
};
