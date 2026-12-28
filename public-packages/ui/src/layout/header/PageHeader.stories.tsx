import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";

import { build, ExplorePanel, resources, slug } from "../../__mocks__/ExplorePanel";
import { StoryGallery } from "../../__mocks__/StoryGallery";
import { Button } from "../../actions/button";
import { Brand } from "../../navigation/brand";
import { LanguageSelector } from "../../navigation/language-selector";
import { Link, RouterLink } from "../../navigation/link";
import { LocaleProvider } from "../locale";
import { PageHeader } from "./index";

const profile = {
  groups: [{ id: "account", items: [{ href: "#account", label: "Account settings" }] }],
  handle: "@alex",
  initials: "AR",
  name: "Alex Rivera",
  signOut: { label: "Sign out", onSelect: fn() },
};

const mainNavigation = {
  items: [
    { current: true, href: "/examples", label: "Examples" },
    { href: "/themes", label: "Themes" },
    { href: "/questions", label: "Questions" },
  ],
  label: "Main navigation",
  mobile: { label: "Open navigation" },
};

const meta = {
  args: {
    brand: (
      <Link className="font-semibold" href="/" variant="plain">
        Fieldnotes
      </Link>
    ),
    navigation: mainNavigation,
    signedIn: false,
    signIn: { href: "#login", label: "Sign in" },
  },
  component: PageHeader,
  parameters: { layout: "fullscreen", pageCanvas: true },
  tags: ["autodocs"],
  title: "UI/Layout/Header/Page Header",
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

function dropdownStory(columns: 1 | 2 | 3): Story {
  const links = columns === 1 ? build : [...build, ...resources];
  return {
    args: {
      navigation: {
        ...mainNavigation,
        items: [
          { href: "#overview", label: "Overview" },
          {
            label: "Explore",
            links: links.map(({ title }) => ({
              current: title === "Templates",
              href: slug(title),
              label: title,
            })),
            panel: <ExplorePanel columns={columns} />,
          },
          { href: "#docs", label: "Docs" },
        ],
      },
    },
    play: async ({ canvas, userEvent }) => {
      const menu = canvas.queryByRole("navigation", { name: "Main navigation" });
      if (!menu) {
        await expect(canvas.getByRole("button", { name: "Open navigation" })).toBeVisible();
        return;
      }
      const nav = within(menu);
      const listStyle = getComputedStyle(nav.getByRole("list"));
      await expect(listStyle.backgroundImage).toBe("none");
      await expect(listStyle.backgroundColor).toBe("rgba(0, 0, 0, 0)");
      const trigger = nav.getByRole("button", { name: "Explore" });
      await expect(trigger).toHaveAttribute("data-border-accent", "bottom");
      nav.getByRole("link", { name: "Overview" }).focus();
      await userEvent.keyboard("{ArrowRight}");
      await waitFor(() => expect(trigger).toHaveFocus());
      await userEvent.keyboard("{Enter}");
      const destination = await nav.findByRole("link", { current: "page", name: /Templates/ });
      await waitFor(() => expect(destination).toBeVisible());
      await expect(nav.getByText("Build")).toBeVisible();
      if (columns >= 2) await expect(nav.getByText("Resources")).toBeVisible();
      if (columns === 3)
        await expect(nav.getByRole("button", { name: "Browse templates" })).toBeVisible();
      const panel = destination.closest<HTMLElement>('[data-slot="navigation-menu-panel"]');
      if (!panel) throw new Error("Missing Explore panel");
      await expect(panel.children).toHaveLength(columns);
      await expect(within(panel).getAllByRole("link")).toHaveLength(links.length);
      await expect(panel.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
      await expect(panel.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => expect(destination).toHaveFocus());
      await userEvent.keyboard("{Escape}");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(trigger).toHaveFocus();
    },
  };
}

export const OneColumnDropdown = dropdownStory(1);
export const TwoColumnDropdown = dropdownStory(2);
export const WithDropdown = dropdownStory(3);

export const ResponsiveGroup: Story = {
  args: {
    navigation: {
      ...mainNavigation,
      items: [
        {
          inlineOnWide: true,
          label: "Explore",
          links: [
            { current: true, href: "#reports", label: "Field reports", shortLabel: "Reports" },
            { href: "#photos", label: "Photo notes", shortLabel: "Photos" },
          ],
        },
      ],
    },
  },
  play: async ({ canvas, userEvent }) => {
    const direct = canvas.queryByRole("link", { name: "Reports" });
    if (direct) {
      await expect(direct).toHaveAttribute("aria-current", "page");
      await expect(canvas.queryByRole("button", { name: "Explore" })).toBeNull();
      return;
    }
    const group = canvas.queryByRole("button", { name: "Explore" });
    const trigger = group ?? canvas.getByRole("button", { name: "Open navigation" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const portal = within(trigger.ownerDocument.body);
    await expect(await portal.findByRole("link", { name: "Field reports" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
  },
};

export const NativeSearch: Story = {
  args: {
    searchForm: {
      action: "/notes",
      defaultValue: "woodland",
      maxLength: 120,
    },
  },
  decorators: [
    (Story) => (
      <LocaleProvider
        messages={{ ui: { headerSearch: { field: "Notes and photos", search: "Search notes" } } }}
      >
        <Story />
      </LocaleProvider>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Search notes" });
    await userEvent.click(trigger);
    const portal = within(trigger.ownerDocument.body);
    const search = within(await portal.findByRole("dialog", { name: "Search notes" }));
    const query = search.getByRole("searchbox", { name: "Notes and photos" });
    await expect(query).toHaveValue("woodland");
    await expect(query).toHaveFocus();
    await waitFor(() => expect(search.getByRole("button", { name: "Search notes" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const RightDropdown: Story = {
  args: {
    navigation: {
      ...mainNavigation,
      items: [{ label: "Explore", links: mainNavigation.items }],
      position: "right",
    },
    signIn: undefined,
  },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.queryByRole("button", { name: "Explore" });
    if (!trigger) return;
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    const link = await canvas.findByRole("link", { name: "Examples" });
    await waitFor(() => {
      expect(link).toBeVisible();
      expect(link.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
      expect(link.getBoundingClientRect().width).toBeGreaterThan(trigger.offsetWidth);
    });
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const Public: Story = {
  args: {
    brand: <Brand className="max-lg:[&>span]:hidden" href="#" />,
    language: (
      <LanguageSelector
        defaultValue="en"
        label="Switch language"
        options={[
          { code: "EN", label: "English", value: "en" },
          { code: "TR", label: "Türkçe", value: "tr" },
        ]}
        presentation="compact"
        variant="ghost"
      />
    ),
    theme: true,
  },
};

const auctionNavigation = {
  action: { href: "#sell", label: "How do I sell?" },
  items: ["All auctions", "Antiques", "Clothing", "Electronics", "Home"].map((label) => ({
    href: slug(label),
    label,
  })),
  label: "Auction categories",
};

export const SignedOut: Story = {
  args: { ...Public.args, navigation: auctionNavigation, onSearch: fn() },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "#login");
    const language = canvas.getByRole("button", { name: /Switch language/ });
    await userEvent.click(language);
    const menu = within(language.ownerDocument.body);
    await userEvent.click(await menu.findByRole("menuitemradio", { name: /Türkçe/ }));
    await expect(language).toHaveAccessibleName(/Türkçe/);
    const appearance = await canvas.findByRole("button", { name: "Appearance controls" });
    await userEvent.click(appearance);
    await expect(appearance).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(appearance);
    await expect(canvas.queryByRole("button", { name: "Theme settings" })).toBeNull();
  },
};

export const SignedOutPhone: Story = {
  args: SignedOut.args,
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const banner = canvas.getByRole("banner");
    const signIn = canvas.getByRole("link", { name: "Sign in" });
    await expect(signIn.getBoundingClientRect().right).toBeLessThanOrEqual(
      banner.getBoundingClientRect().right,
    );
    await userEvent.click(canvas.getByRole("button", { name: "Auction categories" }));
    const drawer = await within(canvasElement.ownerDocument.body).findByRole("dialog");
    await expect(within(drawer).getByRole("link", { name: "How do I sell?" })).toHaveAttribute(
      "href",
      "#sell",
    );
    await userEvent.keyboard("{Escape}");
  },
};

export const SignedIn: Story = {
  args: { ...SignedOut.args, profileMenu: profile, signedIn: true },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.queryByRole("link", { name: "Sign in" })).toBeNull();
    const trigger = canvas.getByRole("button", { name: /Profile menu/ });
    await expect(trigger).toHaveAttribute("data-layout", "compact");
    await expect(trigger).toHaveStyle({ backgroundColor: "rgba(0, 0, 0, 0)", boxShadow: "none" });
    await userEvent.click(trigger);
    const portal = within(canvasElement.ownerDocument.body);
    await expect(await portal.findByRole("menuitem", { name: "Account settings" })).toHaveAttribute(
      "href",
      "#account",
    );
    await userEvent.click(portal.getByRole("menuitem", { name: "Sign out" }));
    await expect(profile.signOut.onSelect).toHaveBeenCalled();
  },
};

export const SignedInTablet: Story = {
  args: SignedIn.args,
  globals: { viewport: { value: "tablet" } },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: /Profile menu/ });
    await expect(trigger).toHaveAttribute("data-layout", "compact");
    const links = within(
      canvas.getByRole("navigation", { name: "Auction categories" }),
    ).getAllByRole("link");
    await expect(new Set(links.map((link) => link.offsetTop)).size).toBe(1);
  },
};

export const SignedInPhone: Story = {
  args: SignedIn.args,
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: /Profile menu/ });
    await expect(trigger).toHaveAttribute("data-layout", "compact");
    await expect(trigger).toHaveStyle({ backgroundColor: "rgba(0, 0, 0, 0)", boxShadow: "none" });
    await userEvent.click(trigger);
    const item = await within(canvasElement.ownerDocument.body).findByRole("menuitem", {
      name: "Account settings",
    });
    await waitFor(() => expect(item).toBeVisible());
    await userEvent.keyboard("{Escape}");
  },
};

export const Studio: Story = {
  args: {
    actions: (
      <Button size="icon-lg" tooltip="Notifications" variant="ghost">
        <Bell aria-hidden="true" />
      </Button>
    ),
    brand: <Brand className="max-lg:[&>span]:hidden" href="#" />,
    context: "studio",
    navigation: {
      ...mainNavigation,
      items: [
        { current: true, href: "#projects", label: "Projects" },
        { href: "#templates", label: "Templates" },
      ],
    },
    onSearch: fn(),
    profileMenu: profile,
    searchLabels: { close: "Close search", search: "Search Studio" },
    signedIn: true,
    theme: true,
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
    navigation: {
      ...mainNavigation,
      items: [
        { href: "#about", label: "About me" },
        { current: true, href: "#projects", label: "Projects" },
        { href: "#skills", label: "Skills" },
      ],
    },
    signIn: undefined,
    theme: true,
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
  if (args.navigation?.position === "left") {
    const brand = canvas.getByRole("link", { name: "Fieldnotes" }).getBoundingClientRect();
    await expect(divider.left).toBeGreaterThanOrEqual(brand.right);
    await expect(links.left).toBeGreaterThanOrEqual(divider.right);
    await expect(links.left - brand.right).toBeLessThan(32);
  } else {
    const control = canvas
      .getByRole(args.onSearch ? "button" : "link", { name: args.onSearch ? "Search" : "Sign in" })
      .getBoundingClientRect();
    await expect(divider.left).toBeGreaterThanOrEqual(links.right);
    await expect(control.left).toBeGreaterThanOrEqual(divider.right);
    await expect(control.left - links.right).toBeLessThan(32);
  }
};

export const LeftNavigation: Story = {
  args: { navigation: { ...mainNavigation, position: "left" } },
  play: checkSideNavigation,
};
export const RightNavigation: Story = {
  args: { navigation: { ...mainNavigation, position: "right" } },
  play: checkSideNavigation,
};

export const LeftWithSearch: Story = {
  args: { navigation: { ...mainNavigation, position: "left" }, onSearch: fn() },
  play: checkSideNavigation,
};

export const RightWithSearch: Story = {
  args: { navigation: { ...mainNavigation, position: "right" }, onSearch: fn() },
  play: checkSideNavigation,
};

/** At the tablet breakpoint, links replace the phone drawer. */
export const TabletNavigation: Story = {
  args: {
    navigation: {
      ...mainNavigation,
      items: [
        ...mainNavigation.items,
        { href: "/start", label: "Start" },
        { href: "/studio", label: "Studio" },
        { href: "/sections", label: "Sections" },
      ],
    },
    onSearch: fn(),
  },
  globals: { viewport: { value: "tablet" } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Open navigation" })).toBeNull();
    const links = within(canvas.getByRole("navigation", { name: "Main navigation" })).getAllByRole(
      "link",
    );
    await expect(links).toHaveLength(6);
    await expect(new Set(links.map((link) => link.offsetTop)).size).toBe(1);
    const search = canvas.getByRole("button", { name: "Search" });
    for (const link of links) {
      await expect(link).toBeVisible();
      await expect(link.offsetHeight).toBe(36);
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
    context: "studio",
    onSearch: fn(),
    signIn: undefined,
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

/** The app names the current link, highlights the final link and groups the compact menu. */
export const GroupedMenu = {
  args: {
    navigation: {
      action: { href: "#sell", label: "Satış yap", linkAs: RouterLink },
      items: [
        { current: false, href: "#all", label: "Tümü" },
        { current: true, href: "#watches", label: "Saat" },
      ],
      label: "Ana gezinme",
      mobile: {
        closeLabel: "Menüyü kapat",
        groups: [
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
        label: "Menüyü aç",
      },
    },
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
} satisfies Story;

export const RightPhoneNavigation: Story = {
  args: { ...GroupedMenu.args, navigation: { ...GroupedMenu.args.navigation, position: "right" } },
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
  play: async ({ canvas, userEvent }) => {
    if (canvas.queryByRole("button", { name: "Menüyü aç" })) return;
    const current = canvas.getByRole("link", { name: "Saat" });
    const action = canvas.getByRole("link", { name: "Satış yap" });
    await expect(getComputedStyle(current).minHeight).toBe("36px");
    await expect(action).toHaveAttribute("data-slot", "navigation-menu-navbar-item");
    await expect(getComputedStyle(canvas.getByText("Satış yap")).borderBottomWidth).toBe("1px");
    current.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(action).toHaveFocus());
    await expect(action.querySelector("svg")).toBeVisible();
    await expect(action).toHaveAttribute("href", "#sell");
  },
};

/** Without destinations there is no menu button. */
export const BrandOnly: Story = { args: { navigation: undefined, signIn: undefined } };

const dropdownExamples = {
  "Dropdown · 1 column": OneColumnDropdown,
  "Dropdown · 2 columns": TwoColumnDropdown,
  "Dropdown · 3 columns": WithDropdown,
};

export const AllVariants: Story = {
  parameters: { layout: "padded" },
  play: async ({ canvas, userEvent }) => {
    const triggers = canvas.queryAllByRole("button", { name: "Explore" });
    const [first] = triggers;
    if (!first) return;
    await expect(triggers).toHaveLength(3);
    await userEvent.hover(first);
    const link = await canvas.findByRole("link", { current: "page", name: /Templates/ });
    // The following header crosses the first row of the open panel.
    await waitFor(() => {
      const { left, top, width, height } = link.getBoundingClientRect();
      const hit = link.ownerDocument.elementFromPoint(left + width / 2, top + height / 2);
      expect(link.contains(hit)).toBe(true);
    });
    await userEvent.unhover(first);
    await waitFor(() => expect(link).not.toBeInTheDocument());
  },
  render: () => (
    <StoryGallery
      stories={{
        ...dropdownExamples,
        BrandOnly,
        Default,
        // Let Header raise the open menu above its siblings without a sticky layer per sample.
        default: { ...meta, args: { ...meta.args, className: "static z-auto" } },
        GroupedMenu,
        HighlightedLink,
        LeftNavigation,
        LeftWithSearch,
        Portfolio,
        Public,
        RightNavigation,
        RightWithSearch,
        SignedIn,
        SignedOut,
        Studio,
        WithSearch,
      }}
      wide
    />
  ),
};
