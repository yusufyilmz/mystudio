import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { RangeArtwork } from "../../icons";
import { cardStoryImages } from "../story-images";
import { RevealCard } from "./RevealCard";

const media = <RangeArtwork />;

const meta = {
  args: {
    brief: "A short introduction",
    defaultExpanded: false,
    details: "The full story, revealed on focus, hover, or activation.",
    heading: "Case study",
  },
  component: RevealCard,
  decorators: [
    (Story, { id }) => (
      <div
        className={
          id.endsWith("--all-variants") || id.endsWith("--disclosure-modes") ? "w-full" : "max-w-sm"
        }
      >
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Cards/Reveal Card",
} satisfies Meta<typeof RevealCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Compact: Story = {
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading").getBoundingClientRect();
    const toggle = canvas.getByRole("button").getBoundingClientRect();
    await expect(toggle.left).toBeGreaterThanOrEqual(heading.right);
    await expect(toggle.top + toggle.height / 2).toBeCloseTo(heading.top + heading.height / 2, 0);
  },
};
export const Expanded: Story = { args: { defaultExpanded: true } };
export const Rich: Story = { args: { media, mode: "rich" } };
export const Quiet: Story = { args: { mode: "quiet" } };
export const Feature: Story = {
  args: {
    brief: "A portfolio and a downloadable CV from the same details.",
    details:
      "Choose a layout and a CV format. One update keeps both ready, and nothing is public until you publish it.",
    gradient: "accent-glow",
    heading: "Your work. Your story.",
    interaction: "static",
    intro: <p className="mb-s text-xs text-muted-foreground">Portfolio</p>,
    subject: "Your work. Your story.",
  },
};
export const Project: Story = {
  args: {
    brief: "Build pages from sections, with a private draft until you publish.",
    details: "A page builder with themes, reusable sections and live preview.",
    heading: "PageForge",
    // biome-ignore lint/performance/noImgElement: stories use inline artwork.
    media: <img alt="PageForge preview" src={cardStoryImages.noon} />,
    mode: "rich",
    subtitle: "Product design and engineering",
  },
};

export const DisclosureModes: Story = {
  args: {
    brief: "A trail guide for weekend hikers.",
    details:
      "Hikers can compare routes by distance and elevation, save a map for offline use and share their planned return time with a friend.",
  },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getAllByRole("button", { name: "Show details" })[0];
    if (!trigger) throw new Error("Missing disclosure control");
    const details = trigger.ownerDocument.getElementById(
      trigger.getAttribute("aria-controls") ?? "",
    );
    if (!details) throw new Error("Missing disclosure details");
    const style = getComputedStyle(details);
    const reduced = style.getPropertyValue("--motion-scale").trim() === "0";
    await expect(style.transitionDuration).toBe(reduced ? "0s, 0s, 0s" : "0.58s, 0.38s, 0.58s");
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
  render: (args) => (
    <div className="grid max-w-6xl items-start gap-md md:grid-cols-3">
      <RevealCard {...args} mode="standard" />
      <RevealCard {...args} mode="quiet" />
      <RevealCard {...args} media={media} mode="rich" />
    </div>
  ),
};

/** The live copy variant: the toggle says what to do for mouse, touch or keyboard. */
export const WithHints: Story = {
  args: { credit: "Photography: Fictional Studio, 2026", hints: true },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button");
    const hint = matchMedia("(pointer: coarse)").matches ? "Tap for details" : "Hover to explore";
    await expect(canvas.getByText(hint)).toBeVisible();
    await expect(trigger).toHaveAccessibleName(hint);
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAccessibleName("Hide details");
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveAccessibleName("Show details");
    await userEvent.tab();
    await expect(trigger).toHaveAccessibleName(hint);
  },
};

export const AllVariants: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getAllByRole("button", { name: "Show details" })[0];
    const card = trigger?.closest('[data-slot="reveal-card"]');
    if (!trigger || !card) throw new Error("Missing disclosure control");
    const rim = getComputedStyle(card, "::before");
    const reduced =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      rim.getPropertyValue("--motion-decor").trim() === "0";
    await expect(rim.padding).toBe("1px");
    if (!reduced) {
      await expect(rim.animationName).toBe("motion-border-shimmer");
      await expect(rim.animationDuration).toBe("12s");
    }
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    if (!reduced) await expect(rim.animationPlayState).toBe("paused");
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    if (!reduced) await expect(rim.animationPlayState).toBe("running");
    trigger.blur();
  },
  render: (args) => (
    <VariantGallery
      variants={[
        ["Standard", <RevealCard key="Standard" {...args} mode="standard" />],
        ["Quiet", <RevealCard key="Quiet" {...args} mode="quiet" />],
        ["Rich", <RevealCard key="Rich" {...args} media={media} mode="rich" />],
        ["Initially expanded", <RevealCard key="Initially expanded" {...args} defaultExpanded />],
        ["Accent glow", <RevealCard key="Accent glow" {...args} {...Feature.args} />],
        [
          "Interaction hints",
          <RevealCard
            key="Interaction hints"
            {...args}
            {...WithHints.args}
            hints={{
              close: "Hide details",
              hover: "Details",
              keyboard: "Details",
              touch: "Show details",
            }}
          />,
        ],
      ]}
    />
  ),
};
