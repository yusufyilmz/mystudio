import type { Meta, StoryObj } from "@storybook/react-vite";
import { NavigationMenu as NavigationMenuPrimitive } from "radix-ui";
import { expect, waitFor, within } from "storybook/test";

import { build, ExplorePanel, resources, slug } from "../../__mocks__/ExplorePanel";
import { VariantGallery } from "../../__mocks__/VariantGallery";
import { Menubar } from "../../overlays/menubar";
import { NavigationMenu, type NavigationMenuProps } from "./NavigationMenu";
import { NavigationMenuItem } from "./NavigationMenuItem";
import { NavigationMenuLink } from "./NavigationMenuLink";
import { NavigationMenuPanel } from "./NavigationMenuPanel";

const navigationMenuStory = {
  args: { "aria-label": "Main", viewport: true },
  decorators: [
    (Story) => (
      <div className="p-s">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof NavigationMenu>;

const meta = {
  component: NavigationMenu,
  subcomponents: {
    Menubar,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuPanel,
  },
  tags: ["autodocs"],
  title: "UI/Navigation/Navigation Menu",
} satisfies Meta<typeof NavigationMenu>;

export default meta;

type NavigationMenuStory = StoryObj<
  typeof navigationMenuStory & { component: typeof NavigationMenu }
>;

function ExampleNavigation(props: NavigationMenuProps) {
  return (
    <NavigationMenu {...props}>
      <NavigationMenuItem href="#overview" label="Overview" value="overview" />
      <NavigationMenuItem active label="Explore" showChevron value="explore">
        <ExplorePanel />
      </NavigationMenuItem>
      <NavigationMenuItem href="#docs" label="Docs" value="docs" />
    </NavigationMenu>
  );
}

export const Default: NavigationMenuStory = {
  ...navigationMenuStory,
  render: (args) => <ExampleNavigation {...args} />,
};

export const WithBackground: NavigationMenuStory = {
  ...Default,
  args: { ...navigationMenuStory.args, withBackground: true },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Explore" });
    await expect(getComputedStyle(canvas.getByRole("list")).backgroundImage).toContain(
      "radial-gradient",
    );
    await expect(trigger).toHaveAttribute("data-border-accent", "bottom");
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveFocus();
    // The focus outline covers the selected border and leaves the bar's padding clear.
    const focus = getComputedStyle(trigger);
    await expect(focus.outlineWidth).toBe("2px");
    await expect(focus.outlineOffset).toBe("-2px");
  },
};

export const OpenPanel: NavigationMenuStory = {
  ...navigationMenuStory,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Explore" }));
    // The panel fades in, so it reads as hidden for the first frame.
    const first = await canvas.findByRole("link", { name: /Templates/ });
    await waitFor(() => expect(first).toBeVisible());
    const panel = first.closest<HTMLElement>('[data-slot="navigation-menu-panel"]');
    if (!panel) throw new Error("Missing open menu panel");
    const destinations = within(panel).getAllByRole("link");
    await expect(destinations).toHaveLength(build.length + resources.length);
    for (const link of destinations) {
      await expect(getComputedStyle(link).boxShadow).toBe("none");
      await expect(getComputedStyle(link).borderWidth).toBe("0px");
      const followsLink = link.previousElementSibling?.matches("a");
      await expect(getComputedStyle(link, "::before").height).toBe(followsLink ? "1px" : "auto");
    }
    const effect = panel.querySelector('[data-background-effect="orbs"]');
    if (!effect) throw new Error("Missing featured card artwork");
    await expect(effect.closest('[data-slot="card"]')).toHaveClass("shadow-md");
    await expect(getComputedStyle(effect).opacity).toBe("0.65");
    const action = canvas.getByRole("button", { name: "Browse templates" });
    await expect(action.scrollWidth).toBeLessThanOrEqual(action.clientWidth + 1);
    await expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth + 1);
    const viewport = panel.closest('[data-slot="navigation-menu-viewport"]');
    if (!viewport) throw new Error("Missing menu viewport");
    await expect(getComputedStyle(panel).boxShadow).not.toContain("8px 16px");
    await expect(getComputedStyle(viewport).boxShadow).toContain("8px 16px");
  },
  render: Default.render,
};

export const InlinePanels: NavigationMenuStory = {
  ...navigationMenuStory,
  args: { ...navigationMenuStory.args, viewport: false },
  render: Default.render,
};

function MenuExample({ viewport }: { viewport: boolean }) {
  return (
    <div className="min-h-48">
      <NavigationMenu
        aria-label={viewport ? "Shared viewport menu" : "Inline menu"}
        viewport={viewport}
      >
        <NavigationMenuItem label="Overview" value="overview" />
        <NavigationMenuItem active label="Explore" showChevron value="explore">
          <NavigationMenuPanel>
            <div className="flex flex-col gap-xs">
              {build.slice(0, 2).map((item) => (
                <NavigationMenuLink {...item} href={slug(item.title)} key={item.title} />
              ))}
            </div>
          </NavigationMenuPanel>
        </NavigationMenuItem>
        <NavigationMenuItem label="Docs" value="docs" />
      </NavigationMenu>
    </div>
  );
}

export const AllVariants: NavigationMenuStory = {
  ...navigationMenuStory,
  play: async ({ canvas, userEvent }) => {
    const menu = canvas.getByRole("navigation", { name: "Shared viewport menu" });
    const trigger = within(menu).getByRole("button", { name: "Explore" });
    await userEvent.click(trigger);
    const first = await canvas.findByRole("link", { name: /Templates/ });
    const viewport = first.closest('[data-slot="navigation-menu-viewport"]');
    if (!viewport) throw new Error("Missing shared viewport");
    await waitFor(() => expect(viewport).toBeVisible());
    // A genuinely tall panel must still scroll on short screens.
    if (viewport.scrollHeight <= Number.parseFloat(getComputedStyle(viewport).maxHeight)) {
      await expect(viewport.scrollHeight).toBe(viewport.clientHeight);
      await expect(viewport.scrollWidth).toBe(viewport.clientWidth);
    }
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  },
  render: () => (
    <VariantGallery
      variants={[
        ["Shared viewport", <MenuExample key="shared-viewport" viewport />],
        ["Inline panel", <MenuExample key="inline-panel" viewport={false} />],
      ]}
    />
  ),
};

const navigationMenuDestinationStory = {
  args: {
    description: "Start with a complete page.",
    href: "#templates",
    presentation: "prominent",
    title: "Templates",
  },
  render: (args) => (
    <NavigationMenu aria-label="Main" defaultValue="open" viewport={false}>
      <NavigationMenuItem label="Explore" value="open">
        <NavigationMenuPanel className="w-80">
          <NavigationMenuLink {...args} />
        </NavigationMenuPanel>
      </NavigationMenuItem>
    </NavigationMenu>
  ),
} satisfies Meta<typeof NavigationMenuLink>;

type NavigationMenuDestinationStory = StoryObj<
  typeof navigationMenuDestinationStory & { component: typeof NavigationMenuLink }
>;

export const NavigationMenuDestinationProminent: NavigationMenuDestinationStory = {
  ...navigationMenuDestinationStory,
  play: async ({ canvas }) => {
    const panel = canvas
      .getByRole("link", { name: /Templates/ })
      .closest('[data-slot="navigation-menu-panel"]');
    if (!panel) throw new Error("Missing panel");
    // The panel must not shrink to the width of its trigger on small screens.
    const trigger = canvas.getByRole("button", { name: "Explore" });
    await expect(panel.clientWidth).toBeGreaterThan(trigger.offsetWidth * 2);
  },
};

export const NavigationMenuDestinationQuiet: NavigationMenuDestinationStory = {
  ...navigationMenuDestinationStory,
  args: { ...navigationMenuDestinationStory.args, presentation: "quiet" },
};

export const NavigationMenuDestinationAllVariants: NavigationMenuDestinationStory = {
  ...navigationMenuDestinationStory,
  parameters: { layout: "padded" },
  render: (args) => (
    <NavigationMenuPrimitive.Root aria-label="Destination examples">
      <VariantGallery
        variants={[
          ["Prominent", <NavigationMenuLink key="prominent" {...args} presentation="prominent" />],
          ["Quiet", <NavigationMenuLink key="quiet" {...args} presentation="quiet" />],
        ]}
        wide
      />
    </NavigationMenuPrimitive.Root>
  ),
};

const navigationMenuNavbarItemStory = {
  args: { label: "Explore", showChevron: false, value: "explore" },
  render: (args) => (
    <NavigationMenu aria-label="Main">
      <NavigationMenuItem {...args} />
    </NavigationMenu>
  ),
} satisfies Meta<typeof NavigationMenuItem>;

type NavigationMenuItemStory = StoryObj<
  typeof navigationMenuNavbarItemStory & { component: typeof NavigationMenuItem }
>;

export const NavigationMenuItemDefault: NavigationMenuItemStory = {
  ...navigationMenuNavbarItemStory,
};

export const NavigationMenuItemActive: NavigationMenuItemStory = {
  ...navigationMenuNavbarItemStory,
  args: { ...navigationMenuNavbarItemStory.args, active: true },
};

export const NavigationMenuItemWithChevron: NavigationMenuItemStory = {
  ...navigationMenuNavbarItemStory,
  args: { ...navigationMenuNavbarItemStory.args, showChevron: true },
};

export const NavigationMenuItemAllVariants: NavigationMenuItemStory = {
  ...navigationMenuNavbarItemStory,
  parameters: { layout: "padded" },
  render: (args) => (
    <VariantGallery
      variants={[
        [
          "Default",
          <NavigationMenu aria-label="Default navigation item" key="default">
            <NavigationMenuItem {...args} value="default" />
          </NavigationMenu>,
        ],
        [
          "Active",
          <NavigationMenu aria-label="Active navigation item" key="active">
            <NavigationMenuItem {...args} active value="active" />
          </NavigationMenu>,
        ],
        [
          "With chevron",
          <NavigationMenu aria-label="Navigation item with chevron" key="with-chevron">
            <NavigationMenuItem label={args.label} showChevron value="chevron">
              <NavigationMenuPanel>Explore the UI library.</NavigationMenuPanel>
            </NavigationMenuItem>
          </NavigationMenu>,
        ],
      ]}
    />
  ),
};

const navigationMenuPanelStory = {
  parameters: { layout: "padded" },
  render: (args) => <NavigationMenuPanel {...args} />,
} satisfies Meta<typeof NavigationMenuPanel>;

type NavigationMenuPanelStory = StoryObj<
  typeof navigationMenuPanelStory & { component: typeof NavigationMenuPanel }
>;

const destinations = (
  <div className="flex flex-col gap-s">
    <p className="text-xs font-medium text-muted-foreground">Destinations</p>
    <NavigationMenuLink
      description="Start with a complete page."
      href="#templates"
      title="Templates"
    />
  </div>
);

const navigationMenuPanelResources = (
  <div className="flex flex-col gap-s">
    <p className="text-xs font-medium text-muted-foreground">Resources</p>
    <NavigationMenuLink
      description="Read the guides."
      href="#guides"
      presentation="quiet"
      title="Guides"
    />
  </div>
);

const featured = (
  <div className="flex flex-col gap-s">
    <p className="text-xs font-medium text-muted-foreground">Featured</p>
    <p className="text-sm text-foreground">Sample content for the featured column.</p>
  </div>
);

export const NavigationMenuPanelThreeColumns: NavigationMenuPanelStory = {
  ...navigationMenuPanelStory,
  render: (args) => (
    <NavigationMenuPrimitive.Root>
      <NavigationMenuPanel {...args}>
        {destinations}
        {navigationMenuPanelResources}
        {featured}
      </NavigationMenuPanel>
    </NavigationMenuPrimitive.Root>
  ),
};

export const NavigationMenuPanelAllVariants: NavigationMenuPanelStory = {
  ...navigationMenuPanelStory,
  render: (args) => (
    <NavigationMenuPrimitive.Root aria-label="Panel examples">
      <VariantGallery
        variants={[
          [
            "One column",
            <NavigationMenuPanel key="one-column" {...args}>
              {destinations}
            </NavigationMenuPanel>,
          ],
          [
            "Two columns",
            <NavigationMenuPanel key="two-columns" {...args}>
              {destinations}
              {navigationMenuPanelResources}
            </NavigationMenuPanel>,
          ],
          [
            "Three columns",
            <NavigationMenuPanel key="three-columns" {...args}>
              {destinations}
              {navigationMenuPanelResources}
              {featured}
            </NavigationMenuPanel>,
          ],
        ]}
        wide
      />
    </NavigationMenuPrimitive.Root>
  ),
};
