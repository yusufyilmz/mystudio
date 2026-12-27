import type { Meta, StoryObj } from "@storybook/react-vite";
import { Compass, CreditCard, LogOut, Settings } from "lucide-react";
import { expect, fn } from "storybook/test";

import { backgroundControls, customBorderAccent } from "../../__mocks__/BackgroundOptions.fixtures";
import { VariantGallery } from "../../__mocks__/VariantGallery";
import { borderAccentPositions } from "../../effects/background";
import { borderEffects } from "../../effects/border";
import { MenuItem, type MenuItemProps } from "./MenuItem";

const effects = ["none", "aurora", "shimmer", "spotlight"] as const;
const hoverEffects = ["none", "glow", "lift", "sweep"] as const;

const effectControls = {
  borderAccent: backgroundControls.borderAccent,
  borderEffect: backgroundControls.borderEffect,
  effect: { control: "select", options: effects },
  hoverEffect: { control: "select", options: hoverEffects },
} as const;

const meta = {
  component: MenuItem,
  decorators: [
    (Story, context) =>
      context.parameters.variantGallery ? (
        <Story />
      ) : (
        <div className="w-60">
          <Story />
        </div>
      ),
  ],
  tags: ["autodocs"],
  title: "UI/Overlays/Menu Item",
} satisfies Meta<typeof MenuItem>;

export default meta;
type Story = StoryObj;
type EffectStory = StoryObj<
  Pick<MenuItemProps, keyof typeof effectControls | "children" | "nav"> & { href?: string }
>;

const selectSettings = fn();

export const Standard: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: /Edit settings/ })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(selectSettings).toHaveBeenCalledOnce();
  },
  render: () => (
    <MenuItem icon={<Settings />} onClick={selectSettings} shortcut="⌘,">
      Edit settings
    </MenuItem>
  ),
};

/** Combine a surface, a hover response, a border and a single accent stripe in Controls. */
export const Playground: EffectStory = {
  args: {
    borderAccent: "bottom",
    borderEffect: "none",
    children: "Explore",
    effect: "aurora",
    hoverEffect: "lift",
    nav: true,
  },
  argTypes: effectControls,
};

/** Edit the position, size in pixels and CSS gradient together in Controls. */
export const CustomBorderAccent: EffectStory = {
  args: {
    borderAccent: { ...customBorderAccent, size: 3 },
    borderEffect: "gradient",
    children: "Billing",
    href: "#billing",
    nav: true,
  },
  argTypes: { ...effectControls, borderAccent: { control: "object" } },
};

function sample(label: string, props: MenuItemProps) {
  return (
    <MenuItem
      borderAccent="none"
      className="w-auto min-w-32"
      icon={<Compass />}
      key={label}
      nav
      {...props}
    >
      {label}
    </MenuItem>
  );
}

/** Hover or tab through the examples to compare the interactive effects. */
export const Effects: Story = {
  parameters: { layout: "padded", variantGallery: true },
  play: async ({ canvas }) => {
    const glow = canvas.getByRole("button", { name: "glow" });
    await expect(glow).toHaveAttribute("data-hover-effect", "glow");
    for (const border of borderEffects) {
      if (border === "none") continue;
      const item = canvas.getByRole("button", { name: border });
      await expect(item).toHaveAttribute("data-border-effect", border);
      await expect(getComputedStyle(item, "::before").backgroundImage).not.toBe("none");
    }
    for (const position of borderAccentPositions) {
      const item = canvas.getByRole("button", { name: position });
      const stripe = item.querySelector('[data-layer="border-accent"]');
      await expect(stripe).toHaveAttribute("data-border-accent", position);
      const vertical = position === "left" || position === "right";
      await expect(stripe?.getBoundingClientRect()[vertical ? "width" : "height"]).toBe(4);
    }
  },
  render: () => (
    <VariantGallery
      variants={[
        [
          "effect",
          <div className="flex flex-wrap gap-md" key="effect">
            {effects.map((effect) => sample(effect, { effect }))}
          </div>,
        ],
        [
          "hoverEffect",
          <div className="flex flex-wrap gap-md" key="hover">
            {hoverEffects.map((hoverEffect) => sample(hoverEffect, { hoverEffect }))}
          </div>,
        ],
        [
          "borderEffect",
          <div className="flex flex-wrap gap-md" key="border">
            {borderEffects.map((borderEffect) => sample(borderEffect, { borderEffect }))}
          </div>,
        ],
        [
          "borderAccent",
          <div className="flex flex-wrap gap-md" key="accent">
            {sample("none", { "aria-current": "page", borderAccent: "none" })}
            {borderAccentPositions.map((borderAccent) => sample(borderAccent, { borderAccent }))}
            {sample("Custom gradient", { borderAccent: { ...customBorderAccent, size: 3 } })}
          </div>,
        ],
      ]}
      wide
    />
  ),
};

export const Navigation: Story = {
  play: async ({ canvas, userEvent }) => {
    const current = canvas.getByRole("link", { current: "page", name: "Billing" });
    const action = canvas.getByRole("button", { name: "Settings" });
    const accent = getComputedStyle(current);
    await expect(accent.backgroundImage).toContain("linear-gradient(90deg");
    await expect(accent.backgroundSize).toBe("100% 3px");
    await expect(accent.backgroundPositionY).toBe("100%");
    await expect(accent.borderWidth).toBe("0px");
    await expect(getComputedStyle(action).backgroundImage).toBe("none");
    await userEvent.tab();
    await expect(current).toHaveFocus();
    await userEvent.tab();
    await expect(action).toHaveFocus();
    await expect(getComputedStyle(action).backgroundImage).toBe(accent.backgroundImage);
    action.blur();
  },
  render: () => (
    <div className="flex gap-xs">
      <MenuItem aria-current="page" href="#billing" icon={<CreditCard />} nav>
        Billing
      </MenuItem>
      <MenuItem icon={<Settings />} nav>
        Settings
      </MenuItem>
    </div>
  ),
};

export const RoundedLink: Story = {
  render: () => (
    <MenuItem density="comfortable" href="#billing" icon={<CreditCard />} presentation="rounded">
      Billing
    </MenuItem>
  ),
};

export const RoundedWrappedFocus: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(
      canvas.getByRole("link", { name: "Manage portfolio visibility and account preferences" }),
    ).toHaveFocus();
  },
  render: () => (
    <MenuItem href="#settings" icon={<Settings />} presentation="rounded" state="focus">
      Manage portfolio visibility and account preferences
    </MenuItem>
  ),
};

export const Destructive: Story = {
  render: () => (
    <MenuItem icon={<LogOut />} presentation="rounded" state="destructive">
      Sign out
    </MenuItem>
  ),
};

export const Disabled: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Edit settings" })).toBeDisabled();
  },
  render: () => <MenuItem state="disabled">Edit settings</MenuItem>,
};

export const AllVariants: Story = {
  parameters: { layout: "padded", variantGallery: true },
  render: () => (
    <VariantGallery
      variants={[
        [
          "Standard",
          <MenuItem icon={<Settings aria-hidden />} key="standard" shortcut="⌘,">
            Edit settings
          </MenuItem>,
        ],
        [
          "Rounded link",
          <MenuItem
            density="comfortable"
            href="#billing"
            icon={<CreditCard aria-hidden />}
            key="rounded-link"
            presentation="rounded"
          >
            Billing
          </MenuItem>,
        ],
        [
          "Nav",
          <MenuItem aria-current="page" href="#billing" icon={<CreditCard />} key="nav" nav>
            Billing
          </MenuItem>,
        ],
        [
          "Hover",
          <MenuItem key="hover" state="hover">
            Manage preferences
          </MenuItem>,
        ],
        [
          "Focus",
          <MenuItem
            href="#settings"
            icon={<Settings aria-hidden />}
            key="focus"
            presentation="rounded"
            state="focus"
          >
            Manage portfolio visibility and account preferences
          </MenuItem>,
        ],
        [
          "Destructive",
          <MenuItem
            icon={<LogOut aria-hidden />}
            key="destructive"
            presentation="rounded"
            state="destructive"
          >
            Sign out
          </MenuItem>,
        ],
        [
          "Disabled",
          <MenuItem key="disabled" state="disabled">
            Edit account
          </MenuItem>,
        ],
      ]}
    />
  ),
};
