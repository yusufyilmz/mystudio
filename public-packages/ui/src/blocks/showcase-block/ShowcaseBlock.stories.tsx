import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { siteFixtures } from "../../__mocks__/site.fixtures";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { ShowcaseBlock } from "./ShowcaseBlock";

const meta = {
  args: {
    accent: "Start from an example.",
    description: "Each one is a real theme with sample content.",
    eyebrow: "EXAMPLES",
    headingId: "examples",
    items: Object.values(siteFixtures).map((site) => ({
      actionLabel: "Use template",
      href: "#template",
      id: site.kind,
      label: site.kind,
      site,
    })),
    labels: { next: "Next", preview: "Preview", previous: "Previous", showSlide: "Show example" },
    title: "Built with one studio.",
  },
  component: ShowcaseBlock,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  title: "UI/Blocks/Showcase Block",
} satisfies Meta<typeof ShowcaseBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const indicator = canvas.getByRole("button", { name: /Show example 2: / });
    const target = indicator.getBoundingClientRect();
    await expect(target.width).toBeGreaterThanOrEqual(24);
    await expect(target.height).toBeGreaterThanOrEqual(24);
    await userEvent.click(indicator);
    await expect(await canvas.findByText("2 / 5")).toBeVisible();
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="grid gap-xl">
      <ShowcaseBlock {...args} />
      <ShowcaseBlock {...args} headingId="one-example" items={args.items.slice(0, 1)} />
    </div>
  ),
};

export const Bleed: Story = {
  args: { bleed: true },
  decorators: [
    (Story) => (
      <div className="@container">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const viewport = canvasElement.querySelector('[data-slot="carousel-content"]');
    if (!viewport) throw new Error("Missing carousel viewport");
    await expect(getComputedStyle(viewport).maskImage).toContain("linear-gradient");
    await userEvent.click(canvas.getByRole("button", { name: /Show example 2/ }));
    await expect(await canvas.findByText("2 / 5")).toBeVisible();
  },
};

export const PauseGlide: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const carousel = canvasElement.querySelector('[data-slot="carousel"]');
    if (!carousel) throw new Error("Missing carousel");
    const status = canvas.getByRole("status");
    await waitFor(() => expect(carousel).toHaveAttribute("data-autoplay", "playing"));
    await expect(status).toHaveAttribute("aria-live", "off");

    await userEvent.click(canvas.getByRole("button", { name: "Pause autoplay" }));
    await userEvent.click(canvas.getByRole("heading", { level: 2 }));
    await expect(carousel).toHaveAttribute("data-autoplay", "paused");
    await expect(status).not.toHaveAttribute("aria-live", "off");
    await userEvent.click(canvas.getByRole("button", { name: "Start autoplay" }));
    await userEvent.click(canvas.getByRole("heading", { level: 2 }));
    await waitFor(() => expect(carousel).toHaveAttribute("data-autoplay", "playing"));
  },
};

export const ScopedMotionOff: Story = {
  decorators: [
    (Story) => (
      <ThemeScopeProvider appearance={{ transition: "none" }}>
        <Story />
      </ThemeScopeProvider>
    ),
  ],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const indicator = canvas.getByRole("button", { name: /Show example 2: / });
    const dot = indicator.firstElementChild;
    const slide = canvasElement.querySelector(".showcase-slide");
    const preview = canvasElement.querySelector('[data-slot="site-mockup"]');
    if (!dot || !slide || !preview) throw new Error("Missing rendered showcase");
    for (const element of [dot, slide, preview]) {
      await expect(getComputedStyle(element).transitionDuration).toBe("0s");
    }
    await expect(canvas.queryByRole("button", { name: "Pause autoplay" })).toBeNull();
    await userEvent.click(indicator);
    await expect(indicator).toHaveAttribute("aria-current", "true");
  },
};
