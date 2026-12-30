import { type ReactNode, useRef, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Briefcase,
  LayoutTemplate,
  MessageSquare,
  Paintbrush,
  Palette,
  PenLine,
  Sparkles,
  User,
} from "lucide-react";
import { expect, fn, screen, waitFor } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { Button } from "../../actions/button";
import { useIsMobile } from "../../hooks/useIsMobile";
import { Brand } from "../../navigation/brand";
import { LanguageSelector } from "../../navigation/language-selector";
import { MobileMenu } from "../../navigation/mobile-menu";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuPanel,
} from "../../navigation/navigation-menu";
import { UserMenuTrigger } from "../../navigation/profile-menu";
import { Menubar, type MenubarEntry } from "../../overlays/menubar";
import { ThemeScopeProvider } from "../../theme/providers";
import { Header, type HeaderProps } from "./Header";

const publicLinks: MenubarEntry[] = [
  { active: true, href: "#examples", label: "Examples" },
  { href: "#start", label: "Start" },
  { href: "#studio", label: "Studio" },
  { href: "#themes", label: "Themes" },
  { href: "#sections", label: "Sections" },
  { href: "#questions", label: "Questions" },
];

const portfolioLinks: MenubarEntry[] = [
  { href: "#about", label: "About me" },
  { href: "#experience", label: "Professional Experience" },
  { active: true, href: "#projects", label: "Projects & Contributions" },
  { href: "#skills", label: "Skills" },
];

const appearance = (
  <Button className="rounded-lg" size="icon-lg" tooltip="Customise appearance" variant="ghost">
    <Palette aria-hidden="true" />
  </Button>
);

function LinkButton({ children }: { children: ReactNode }) {
  return (
    <Button className="shadow-sm" size="sm" variant="outline">
      {children}
      <ArrowUpRight aria-hidden="true" />
    </Button>
  );
}

/** An icon button with a small dot that marks unread items. */
function AlertButton({ children, label }: { children: ReactNode; label: string }) {
  return (
    <span className="relative inline-flex">
      <Button size="icon-lg" tooltip={label} variant="ghost">
        {children}
      </Button>
      <span
        aria-hidden="true"
        className="absolute top-2 right-2 size-1.5 rounded-full bg-primary"
      />
    </span>
  );
}

function MenuTrigger({ items, title }: { items: MenubarEntry[]; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <MobileMenu label="Open menu" onOpenChange={setOpen} open={open} title={title}>
      <Menubar aria-label={title} items={items} layout="vertical" />
    </MobileMenu>
  );
}

const examples = [
  { description: "Portfolios for designers and engineers.", icon: <User />, title: "Portfolios" },
  { description: "Pages that sell a service or studio.", icon: <Briefcase />, title: "Business" },
  { description: "Writing, notes and long reads.", icon: <PenLine />, title: "Blogs" },
];
const studio = [
  { description: "Start from a complete page.", icon: <LayoutTemplate />, title: "Templates" },
  { description: "Fonts, colours and spacing.", icon: <Paintbrush />, title: "Themes" },
  { description: "Draft and edit with the assistant.", icon: <Sparkles />, title: "Assistant" },
  { description: "Guides for your first site.", icon: <BookOpen />, title: "Guides" },
];
const anchor = (title: string) => `#${title.toLowerCase()}`;

/** Public links: Examples and Studio open a panel on hover, the rest are plain items. */
const publicNavigation = (
  <NavigationMenu aria-label="Primary">
    <NavigationMenuItem active label="Examples" showChevron value="examples">
      <NavigationMenuPanel>
        <div className="flex w-[20rem] flex-col gap-xs">
          {examples.map((item) => (
            <NavigationMenuLink {...item} href={anchor(item.title)} key={item.title} />
          ))}
        </div>
      </NavigationMenuPanel>
    </NavigationMenuItem>
    <NavigationMenuItem label="Start" value="start" />
    <NavigationMenuItem label="Studio" showChevron value="studio">
      <NavigationMenuPanel>
        <div className="grid w-xl grid-cols-2 gap-xs">
          {studio.map((item) => (
            <NavigationMenuLink {...item} href={anchor(item.title)} key={item.title} />
          ))}
        </div>
      </NavigationMenuPanel>
    </NavigationMenuItem>
    <NavigationMenuItem label="Themes" value="themes" />
    <NavigationMenuItem label="Sections" value="sections" />
    <NavigationMenuItem label="Questions" value="questions" />
  </NavigationMenu>
);

const meta = {
  args: {
    actions: <LinkButton>Sign in</LinkButton>,
    context: "public",
    leading: <Brand href="#" />,
    navigation: publicNavigation,
    settings: (
      <>
        <LanguageSelector
          className="@max-[46rem]:hidden"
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
  component: Header,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Layout/Header",
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

function PublicHeader(args: HeaderProps) {
  const mobile = useIsMobile();
  return (
    <div className="@container">
      {mobile ? (
        <Header
          actions={args.actions}
          leading={
            <>
              <MenuTrigger items={publicLinks} title="Menu" />
              <Brand className="@sm:hidden" href="#" kind="mark" label="mystudio home" />
              <div className="hidden @sm:block">{args.leading}</div>
            </>
          }
          settings={appearance}
          viewport="compact"
        />
      ) : (
        <Header
          {...args}
          className="@max-[50rem]:[&_.navigation-menu-item]:px-xs"
          leading={
            <>
              <Brand className="@4xl:hidden" href="#" kind="mark" label="mystudio home" />
              <div className="hidden @4xl:block">{args.leading}</div>
            </>
          }
        />
      )}
    </div>
  );
}

/** The public site moves navigation into the menu on phones. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Sign in" })).toHaveClass("shadow-sm");
  },
  render: (args) => (
    <div className="min-h-96">
      <PublicHeader {...args} />
    </div>
  ),
};

const glassSamples = [
  { label: "Light", mode: "light", theme: "royal-indigo" },
  { label: "Dark", mode: "dark", theme: "royal-indigo" },
  { label: "Winter dark", mode: "dark", theme: "winter" },
] as const;

/** Compare the floating header over artwork in separate theme scopes. */
export const GlassSurface: Story = {
  play: async ({ canvas }) => {
    const backgrounds = glassSamples.map(({ label }) => {
      const header = canvas.getByRole("region", { name: label }).querySelector("header");
      if (!header) throw new Error(`Missing header for ${label}`);
      const styles = getComputedStyle(header);
      expect(styles.backdropFilter).toBe("blur(16px)");
      expect(styles.boxShadow).toContain("0px 12px 40px -20px");
      return styles.backgroundColor;
    });
    const [light, dark, winter] = backgrounds;
    await expect(light).not.toBe(dark);
    await expect(dark).toBe(winter);
  },
  render: (args) => (
    <div className="grid gap-md">
      {glassSamples.map(({ label, mode, theme }) => (
        <ThemeScopeProvider
          aria-label={label}
          className="rounded-2xl bg-linear-to-r from-background via-primary/30 to-background p-md text-foreground"
          isolated
          key={label}
          mode={mode}
          role="region"
          theme={theme}
        >
          <p className="mb-sm text-sm">{label}</p>
          <PublicHeader {...args} />
        </ThemeScopeProvider>
      ))}
    </div>
  ),
};

/** Open the public navigation by hover on desktop and by button on narrow screens. */
export const OpenMenu: Story = {
  ...Default,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.queryByRole("button", { name: "Open menu" });
    if (trigger) {
      await userEvent.click(trigger);
      await expect(await screen.findByRole("dialog", { name: "Menu" })).toBeVisible();
      return;
    }
    await userEvent.hover(canvas.getByRole("button", { name: "Examples" }));
    await waitFor(() => expect(canvas.getByRole("link", { name: /Portfolios/ })).toBeVisible());
  },
};

const studioSearch = {
  onSearch: fn(),
  searchLabels: { close: "Close search", search: "Search Studio" },
};

/** Search expands to the left of the Studio controls. */
export const Studio: Story = {
  args: {
    ...studioSearch,
    actions: (
      <>
        <AlertButton label="Messages">
          <MessageSquare aria-hidden="true" />
        </AlertButton>
        <AlertButton label="Notifications">
          <Bell aria-hidden="true" />
        </AlertButton>
        <UserMenuTrigger
          className="@max-2xl/header:hidden"
          initials="AR"
          name="Alex Rivera"
          subtitle="Pro plan"
        />
        <UserMenuTrigger
          className="@2xl/header:hidden"
          initials="AR"
          layout="compact"
          name="Alex Rivera"
        />
      </>
    ),
    className: "max-sm:px-s max-sm:[&_[data-slot=separator]]:hidden",
    context: "studio",
    leading: (
      <Brand className="@max-2xl/header:[&>span]:hidden @max-[17rem]/header:hidden" href="#" />
    ),
    navigation: undefined,
    settings: appearance,
  },
};

export const ExpandedSearch: Story = {
  args: Studio.args,
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Search Studio" });
    await userEvent.click(trigger);
    const field = canvas.getByRole("searchbox", { name: "Search Studio" });
    await expect(field).toHaveFocus();
    await userEvent.keyboard("Design system");
    await expect(args.onSearch).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSearch).toHaveBeenCalledExactlyOnceWith("Design system");
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
    await expect(canvas.queryByRole("searchbox")).toBeNull();
    await userEvent.click(trigger);
    await expect(field).toHaveValue("Design system");
  },
};

function MobileStudioHeader() {
  return (
    <Header
      {...studioSearch}
      actions={
        <>
          <AlertButton label="Notifications">
            <Bell aria-hidden="true" />
          </AlertButton>
          <UserMenuTrigger initials="AR" layout="compact" name="Alex Rivera" />
        </>
      }
      context="studio"
      leading={
        <>
          <MenuTrigger items={publicLinks} title="Studio" />
          <Brand
            className="@max-[17rem]/header:hidden"
            href="#"
            kind="mark"
            label="mystudio home"
          />
        </>
      }
      settings={appearance}
      viewport="mobile"
    />
  );
}

/** A portfolio: initials, section links and a link to build your own CV. */
export const Portfolio: Story = {
  args: {
    actions: <LinkButton>Create your CV</LinkButton>,
    context: "portfolio",
    leading: <Brand href="#" initials="YY." kind="portfolio" />,
    navigation: <Menubar aria-label="Portfolio sections" items={portfolioLinks} />,
    settings: appearance,
  },
};

export const PortfolioTablet: Story = {
  args: {
    ...Portfolio.args,
    actions: undefined,
    className: "min-h-[78px] w-full gap-md px-lg",
    viewport: "tablet",
  },
  globals: { viewport: { value: "tablet" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Portfolio sections" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Open menu" })).toBeNull();
  },
};

/** Phone widths: the menu button opens the links; the brand shrinks to its mark where space is tight. */
export const Mobile: Story = {
  parameters: {
    a11y: {
      config: {
        rules: [
          { enabled: false, id: "landmark-no-duplicate-banner" },
          { enabled: false, id: "landmark-unique" },
        ],
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-lg">
      <Header
        actions={<LinkButton>Sign in</LinkButton>}
        leading={
          <>
            <MenuTrigger items={publicLinks} title="Menu" />
            <Brand href="#" />
          </>
        }
        settings={appearance}
        viewport="mobile"
      />
      <MobileStudioHeader />
      <Header
        actions={<LinkButton>Create your CV</LinkButton>}
        context="portfolio"
        leading={
          <>
            <MenuTrigger items={portfolioLinks} title="Sections" />
            <Brand href="#" initials="YY." kind="portfolio" />
          </>
        }
        settings={appearance}
        viewport="mobile"
      />
      <div className="w-80">
        <Header
          actions={<LinkButton>Sign in</LinkButton>}
          leading={
            <>
              <MenuTrigger items={publicLinks} title="Menu" />
              <Brand href="#" kind="mark" label="mystudio home" />
            </>
          }
          settings={appearance}
          viewport="compact"
        />
      </div>
    </div>
  ),
};

function StickyElevationExample() {
  const viewport = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  return (
    <div className="grid w-full max-w-93.75 gap-sm">
      <section
        aria-label="Sticky header preview"
        className="h-52 overflow-y-auto rounded-lg border border-border bg-background"
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 0)}
        ref={viewport}
      >
        <Header
          actions={
            <Button className="shadow-sm" size="sm" variant="outline">
              Sign in <ArrowUpRight aria-hidden="true" />
            </Button>
          }
          className={`sticky top-0 z-10 rounded-none transition-shadow duration-[calc(var(--transition-base)*var(--motion-scale,1))] ${scrolled ? "shadow-md" : "shadow-none"}`}
          data-elevation={scrolled ? "scrolled" : "top"}
          leading={<Brand href="#sticky-preview-content" />}
          viewport="mobile"
        />
        <div className="flex min-h-72 flex-col gap-sm p-md" id="sticky-preview-content">
          <h2 className="font-semibold">Preview content</h2>
          <p className="text-sm text-muted-foreground">
            Scroll the preview to see the header elevation change.
          </p>
        </div>
      </section>
      <Button
        className="w-fit"
        onClick={() => viewport.current?.scrollTo({ top: scrolled ? 0 : 100 })}
        size="sm"
        variant="outline"
      >
        {scrolled ? "Back to top" : "Simulate scroll"}
      </Button>
    </div>
  );
}

export const StickyElevation: Story = {
  play: async ({ canvas, userEvent }) => {
    const header = canvas
      .getByRole("region", { name: "Sticky header preview" })
      .querySelector("header");
    if (!header) throw new Error("Missing sticky header");
    const before = header.getBoundingClientRect();
    await userEvent.click(canvas.getByRole("button", { name: "Simulate scroll" }));
    await waitFor(() => expect(header.dataset.elevation).toBe("scrolled"));
    await expect(header.getBoundingClientRect().height).toBe(before.height);
    await expect(header.getBoundingClientRect().top).toBe(before.top);
    await userEvent.click(canvas.getByRole("button", { name: "Back to top" }));
    await waitFor(() => expect(header.dataset.elevation).toBe("top"));
  },
  render: () => <StickyElevationExample />,
};

/** Keep both columns within the menu when the Storybook sidebar narrows the preview. */
export const StudioMenu: Story = {
  globals: { viewport: { value: "narrowDesktop" } },
  parameters: {
    viewport: {
      options: {
        narrowDesktop: { name: "Narrow desktop", styles: { height: "443px", width: "952px" } },
      },
    },
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole("button", { name: "Studio" }));
    const first = await canvas.findByRole("link", { name: /Templates/ });
    const panel = first.closest('[data-slot="navigation-menu-panel"]');
    if (!panel) throw new Error("Missing Studio panel");
    await waitFor(() => expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth));
    const questions = canvas.getByRole("button", { name: "Questions" });
    const signIn = canvas.getByRole("button", { name: "Sign in" });
    expect(questions.getBoundingClientRect().right).toBeLessThanOrEqual(
      signIn.getBoundingClientRect().left,
    );
  },
  render: (args) => (
    <div className="w-full max-w-214 min-h-96">
      <PublicHeader {...args} />
    </div>
  ),
};

export const AllVariants: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.queryByRole("button", { name: "Studio" });
    if (!trigger) return;
    const active = canvas.getByRole("button", { name: "Examples" });
    const fontScale = Number.parseFloat(getComputedStyle(trigger).getPropertyValue("--text-scale"));
    await expect(Number.parseFloat(getComputedStyle(trigger).fontSize)).toBeCloseTo(14 * fontScale);
    await expect(getComputedStyle(trigger).fontWeight).toBe("500");
    await expect(getComputedStyle(active).fontWeight).toBe("600");
    for (const link of canvas.getAllByRole("link", { current: "page" })) {
      await expect(getComputedStyle(link).fontSize).toBe(getComputedStyle(active).fontSize);
      await expect(getComputedStyle(link).backgroundImage).toBe(
        getComputedStyle(active).backgroundImage,
      );
    }
    await userEvent.hover(trigger);
    const first = await canvas.findByRole("link", { name: /Templates/ });
    const panel = first.closest('[data-slot="navigation-menu-panel"]');
    if (!panel) throw new Error("Missing Studio panel");
    // A visible link can still be covered by the next floating header.
    await waitFor(() => {
      expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth);
      const links = panel.querySelectorAll("a");
      expect(links).toHaveLength(studio.length);
      for (const link of links) {
        const { right, top, height } = link.getBoundingClientRect();
        const hit = link.ownerDocument.elementFromPoint(right - 8, top + height / 2);
        expect(link.contains(hit)).toBe(true);
      }
    });
    await userEvent.unhover(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  },
  render: (args) => (
    <VariantGallery
      variants={[
        [
          "Public · desktop",
          <section aria-label="Public desktop header" key="Public · desktop">
            <PublicHeader
              {...args}
              settings={
                <>
                  <LanguageSelector
                    className="@max-[46rem]:hidden"
                    defaultValue="en"
                    options={[
                      { code: "EN", label: "EN · English", value: "en" },
                      { code: "TR", label: "TR · Türkçe", value: "tr" },
                    ]}
                    presentation="compact"
                  />
                  {appearance}
                </>
              }
            />
          </section>,
        ],
        [
          "Studio · desktop",
          <section aria-label="Studio desktop header" key="Studio · desktop">
            <Header {...args} {...Studio.args} />
          </section>,
        ],
        [
          "Studio · mobile",
          <section aria-label="Studio mobile header" className="max-w-sm" key="Studio · mobile">
            <MobileStudioHeader />
          </section>,
        ],
        [
          "Portfolio · desktop",
          <section aria-label="Portfolio desktop header" key="Portfolio · desktop">
            <Header {...args} {...Portfolio.args} />
          </section>,
        ],
        [
          "Portfolio · tablet",
          <section
            aria-label="Portfolio tablet header"
            className="max-w-2xl"
            key="Portfolio · tablet"
          >
            <Header
              {...args}
              {...PortfolioTablet.args}
              navigation={<Menubar aria-label="Portfolio tablet sections" items={portfolioLinks} />}
            />
          </section>,
        ],
        [
          "Public · mobile",
          <section aria-label="Public mobile header" className="max-w-sm" key="Public · mobile">
            <Header
              actions={args.actions}
              leading={
                <>
                  <MenuTrigger items={publicLinks} title="Menu" />
                  <Brand href="#" />
                </>
              }
              settings={appearance}
              viewport="mobile"
            />
          </section>,
        ],
        [
          "Public · compact",
          <section aria-label="Public compact header" className="max-w-80" key="Public · compact">
            <Header
              actions={args.actions}
              leading={
                <>
                  <MenuTrigger items={publicLinks} title="Menu" />
                  <Brand href="#" kind="mark" label="mystudio home" />
                </>
              }
              settings={appearance}
              viewport="compact"
            />
          </section>,
        ],
      ]}
      wide
    />
  ),
};
