import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, within } from "storybook/test";

import { getMessages } from "@internal/config/i18n";
import { LocaleProvider } from "@mystudio/ui/locale";

import SiteManagementLoading from "./SiteManagementLoading";
import { SiteSidebarView } from "./SiteSidebar";

const siteId = "3f8b1a52-6a0e-4a53-9a3a-0c6d8b1a2f10";
const base = `/studio/sites/${siteId}`;

const meta = {
  args: {
    domains: true,
    locale: "en",
    pathname: base,
    simpleEditor: true,
    siteId,
    title: "Olive Kitchen",
  },
  component: SiteSidebarView,
  decorators: [
    (Story, { args }) => (
      <LocaleProvider locale={args.locale} messages={getMessages(args.locale)}>
        <Story />
      </LocaleProvider>
    ),
  ],
  title: "PageForge/Site Builder/Site Sidebar",
} satisfies Meta<typeof SiteSidebarView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Collections: Story = {
  args: { pathname: `${base}/collections/menu/pasta` },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("link", { name: "Collections" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Collapse sidebar" }));
    await expect(canvas.getByRole("link", { name: "Collections" })).toHaveAccessibleName(
      "Collections",
    );
  },
};

export const TurkishMobile: Story = {
  args: { domains: false, locale: "tr", pathname: `${base}/settings`, title: "Zeytin Mutfağı" },
  globals: { viewport: { isRotated: false, value: "phone" } },
  play: async ({ canvas, userEvent }) => {
    const labels = getMessages("tr").studio.siteNavigation;
    await userEvent.click(canvas.getByRole("button", { name: labels.open }));
    const menu = await screen.findByRole("dialog", { name: labels.label });
    await expect(within(menu).getByRole("link", { name: labels.settings })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(within(menu).queryByRole("link", { name: labels.domains })).toBeNull();
  },
};

export const Pending: Story = {
  render: (args) => (
    <div className="grid items-start lg:grid-cols-[auto_minmax(0,1fr)]">
      <SiteSidebarView {...args} />
      <SiteManagementLoading />
    </div>
  ),
};
