import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, Palette } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";

import { StoryGallery } from "../../__mocks__/StoryGallery";
import { Button } from "../../actions/button";
import { Brand } from "../../navigation/brand";
import { LanguageSelector } from "../../navigation/language-selector";
import { Link } from "../../navigation/link";
import { UserMenuTrigger } from "../../navigation/profile-menu";
import { PageHeader } from "./index";

const appearance = (
  <Button size="icon-lg" tooltip="Customise appearance" variant="neutral">
    <Palette aria-hidden="true" />
  </Button>
);

const meta = {
  args: {
    actions: <Button variant="outline">Sign in</Button>,
    brand: (
      <Link className="font-semibold" href="/" variant="plain">
        Fieldnotes
      </Link>
    ),
    links: [
      { href: "/examples", label: "Examples" },
      { href: "/themes", label: "Themes" },
      { href: "/questions", label: "Questions" },
    ],
    menuLabel: "Open navigation",
    navigationLabel: "Main navigation",
  },
  argTypes: {
    navigationPosition: { control: "inline-radio", options: ["left", "center", "right"] },
  },
  component: PageHeader,
  parameters: { layout: "fullscreen", pageCanvas: true },
  tags: ["autodocs"],
  title: "UI/Layout/Header/Page Header",
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Public: Story = {
  args: {
    brand: <Brand className="max-lg:[&>span]:hidden" href="#" />,
    settings: (
      <>
        <LanguageSelector
          className="max-lg:hidden"
          defaultValue="en"
          options={[
            { code: "EN", label: "English", value: "en" },
            { code: "TR", label: "Türkçe", value: "tr" },
          ]}
          presentation="compact"
        />
        {appearance}
      </>
    ),
  },
};

export const Studio: Story = {
  args: {
    actions: (
      <>
        <Button size="icon-lg" tooltip="Notifications" variant="neutral">
          <Bell aria-hidden="true" />
        </Button>
        <UserMenuTrigger initials="AR" layout="compact" name="Alex Rivera" />
      </>
    ),
    brand: <Brand className="max-lg:[&>span]:hidden" href="#" />,
    context: "studio",
    links: [
      { current: true, href: "#projects", label: "Projects" },
      { href: "#templates", label: "Templates" },
    ],
    onSearch: fn(),
    searchLabels: { close: "Close search", search: "Search Studio" },
    settings: appearance,
  },
};

export const ExpandedSearch: Story = {
  args: Studio.args,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Search Studio" }));
    await expect(canvas.getByRole("searchbox")).toHaveFocus();
    await expect(canvas.queryByRole("navigation")).toBeNull();
    await userEvent.keyboard("Design system");
  },
};

export const Portfolio: Story = {
  args: {
    actions: (
      <Button size="sm" variant="outline">
        Create your CV
      </Button>
    ),
    brand: <Brand href="#" initials="YY." kind="portfolio" />,
    context: "portfolio",
    links: [
      { href: "#about", label: "About me" },
      { current: true, href: "#projects", label: "Projects" },
      { href: "#skills", label: "Skills" },
    ],
    settings: appearance,
  },
};

const checkSideNavigation: NonNullable<Story["play"]> = async ({ args, canvas }) => {
  const menu = canvas.queryByRole("navigation");
  if (!menu) return;
  const rule = menu
    .closest('[data-slot="header-navigation"]')
    ?.querySelector('[data-slot="separator"]');
  if (!rule) throw new Error("Missing navigation divider");
  await expect(rule).toBeVisible();
  const divider = rule.getBoundingClientRect();
  const links = menu.getBoundingClientRect();
  if (args.navigationPosition === "left") {
    const brand = canvas.getByRole("link", { name: "Fieldnotes" }).getBoundingClientRect();
    await expect(divider.left).toBeGreaterThanOrEqual(brand.right);
    await expect(links.left).toBeGreaterThanOrEqual(divider.right);
    await expect(links.left - brand.right).toBeLessThan(32);
  } else {
    const control = canvas
      .getByRole("button", { name: args.onSearch ? "Search" : "Sign in" })
      .getBoundingClientRect();
    await expect(divider.left).toBeGreaterThanOrEqual(links.right);
    await expect(control.left).toBeGreaterThanOrEqual(divider.right);
    await expect(control.left - links.right).toBeLessThan(32);
  }
};

export const LeftNavigation: Story = {
  args: { navigationPosition: "left" },
  play: checkSideNavigation,
};
export const RightNavigation: Story = {
  args: { navigationPosition: "right" },
  play: checkSideNavigation,
};

export const LeftWithSearch: Story = {
  args: { navigationPosition: "left", onSearch: fn() },
  play: checkSideNavigation,
};

export const RightWithSearch: Story = {
  args: { navigationPosition: "right", onSearch: fn() },
  play: checkSideNavigation,
};

/** At the tablet breakpoint, links replace the phone drawer. */
export const TabletNavigation: Story = {
  args: { onSearch: fn() },
  globals: { viewport: { value: "tablet" } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Open navigation" })).toBeNull();
    const links = within(canvas.getByRole("navigation", { name: "Main navigation" })).getAllByRole(
      "link",
    );
    await expect(links).toHaveLength(3);
    const search = canvas.getByRole("button", { name: "Search" });
    for (const link of links) {
      await expect(link).toBeVisible();
      await expect(link.offsetHeight).toBe(40);
      await expect(link.getBoundingClientRect().right).toBeLessThanOrEqual(
        search.getBoundingClientRect().left,
      );
    }
  },
};

/** The mobile navigation slides in from the left over the sticky header. */
export const PhoneNavigation: Story = {
  args: { onSearch: fn() },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.queryByRole("navigation", { name: "Main navigation" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Open navigation" }));
    const panel = await within(canvasElement.ownerDocument.body).findByRole("dialog");
    await expect(
      within(panel).getByRole("link", { name: "Themes" }).offsetHeight,
    ).toBeGreaterThanOrEqual(44);
    await waitFor(async () => {
      await expect(panel).toHaveAttribute("data-slot", "drawer-content");
      await expect(panel.getBoundingClientRect().left).toBeCloseTo(0, 0);
      await expect(panel.getBoundingClientRect().height).toBe(window.innerHeight);
      await expect(panel.contains(panel.ownerDocument.elementFromPoint(32, 40))).toBe(true);
    });
  },
};

/** The built-in search needs only a submit handler. */
export const WithSearch: Story = {
  args: {
    actions: undefined,
    context: "studio",
    onSearch: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const menu = canvas.queryByRole("navigation");
    const bar = canvas.getByRole("banner").getBoundingClientRect();
    const checkCenter = async () => {
      if (!menu) return;
      const bounds = menu.getBoundingClientRect();
      const offset = bounds.left + bounds.width / 2 - (bar.left + bar.width / 2);
      await expect(Math.abs(offset)).toBeLessThan(9);
    };
    await checkCenter();
    const navigation =
      canvas.queryByRole("button", { name: "Open navigation" }) ??
      canvas.getByRole("link", { name: "Themes" });
    await userEvent.click(canvas.getByRole("button", { name: "Search" }));
    await expect(canvas.getByRole("searchbox")).toHaveFocus();
    await waitFor(() =>
      expect(canvas.getByRole("searchbox").getBoundingClientRect().width).toBeGreaterThan(120),
    );
    await userEvent.keyboard("Themes{Enter}");
    await expect(args.onSearch).toHaveBeenCalledExactlyOnceWith("Themes");
    await userEvent.click(canvas.getByRole("button", { name: "Close search" }));
    await expect(canvas.queryByRole("searchbox")).toBeNull();
    await expect(navigation).toBeVisible();
    await checkCenter();
  },
};

/** The app names the current link, adds one link after the bar and groups the compact menu. */
export const GroupedMenu: Story = {
  args: {
    closeLabel: "Menüyü kapat",
    links: [
      { current: false, href: "#all", label: "Tümü" },
      { current: true, href: "#watches", label: "Saat" },
    ],
    menuGroups: [
      {
        links: [
          { current: false, href: "#all", label: "Tüm ilanlar" },
          { current: false, href: "#sell", label: "Satış yap" },
        ],
      },
      {
        label: "Kategoriler",
        links: [{ current: true, href: "#watches", label: "Kol saatleri" }],
      },
    ],
    menuLabel: "Menüyü aç",
    navigationEnd: (
      <Link className="text-sm font-semibold" href="#sell">
        Satış yap
      </Link>
    ),
    navigationLabel: "Ana gezinme",
    onSearch: fn(),
    searchLabels: { close: "Aramayı kapat", search: "İlan ara" },
  },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const menu = canvas.getByRole("button", { name: "Menüyü aç" });
    await userEvent.click(menu);
    const page = within(canvasElement.ownerDocument.body);
    const categories = within(await page.findByRole("navigation", { name: "Kategoriler" }));
    const link = categories.getByRole("link", { name: "Kol saatleri" });
    await expect(link).toHaveAttribute("aria-current", "page");
    await waitFor(() => expect(page.getByRole("button", { name: "Menüyü kapat" })).toBeVisible());
    await userEvent.click(page.getByRole("button", { name: "Menüyü kapat" }));
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
  },
};

export const RightPhoneNavigation: Story = {
  args: { ...GroupedMenu.args, navigationPosition: "right" },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Menüyü aç" }));
    const panel = await within(canvasElement.ownerDocument.body).findByRole("dialog");
    await expect(panel).toHaveAttribute("data-direction", "right");
  },
};

/** The same destinations in the bar on wide screens. */
export const HighlightedLink: Story = {
  args: { ...GroupedMenu.args, onSearch: undefined },
};

/** Without destinations there is no menu button. */
export const BrandOnly: Story = { args: { actions: undefined, links: [] } };

export const AllVariants: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <StoryGallery
      stories={{
        BrandOnly,
        Default,
        default: meta,
        GroupedMenu,
        HighlightedLink,
        LeftNavigation,
        LeftWithSearch,
        Portfolio,
        Public,
        RightNavigation,
        RightWithSearch,
        Studio,
        WithSearch,
      }}
      wide
    />
  ),
};
