import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { research } from "../SectionViews.fixtures";
import { SectionSplitLayout } from "./SplitLayout";

const meta = {
  args: { ...research, layout: "aside-left" },
  component: SectionSplitLayout,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Section/Split Layout",
} satisfies Meta<typeof SectionSplitLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PageTitle: Story = {
  args: { heading: { eyebrow: "Case study", level: 1 }, stickyHeader: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { level: 1, name: research.label })).toBeVisible();
  },
};

export const StickyHeader: Story = {
  args: {
    items: [
      ...research.items,
      {
        content: "We tested the reservation form with keyboard and screen reader users.",
        id: "access",
        title: "Accessibility",
      },
      {
        content: "Two branches tried the new catalogue for four weeks.",
        id: "pilot",
        title: "Pilot",
      },
      {
        content: "Librarians led short workshops at the start of each shift.",
        id: "training",
        title: "Staff training",
      },
      {
        content: "All six branches now share a single reservation system.",
        id: "launch",
        title: "Launch",
      },
    ],
    stickyHeader: true,
  },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { level: 2 });
    const list = canvas.getByRole("list");
    const viewport = canvas.getByRole("region", { name: research.label }).parentElement;
    if (!viewport) throw new Error("Missing scroll container");
    const start = list.getBoundingClientRect().top;
    const top = heading.getBoundingClientRect().top;
    viewport.scrollTop = 120;
    await expect(list.getBoundingClientRect().top).toBeLessThan(start);
    if (window.matchMedia("(min-width: 48rem)").matches) {
      await expect(heading.getBoundingClientRect().top).toBeCloseTo(top);
    } else {
      await expect(heading.getBoundingClientRect().top).toBeLessThan(top);
    }
    viewport.scrollTop = 0;
  },
  render: (args) => (
    <div className="mx-auto h-96 max-w-5xl overflow-y-auto rounded-xl border border-border p-md [--section-sticky-top:var(--spacing-md)]">
      <SectionSplitLayout {...args} />
    </div>
  ),
};

export const StickyHeaderRight: Story = {
  ...StickyHeader,
  args: { ...StickyHeader.args, layout: "aside-right" },
};

export const Empty: Story = { args: { items: [] } };

const layouts = ["aside-left", "aside-right", "stacked"] as const;

export const Variants: Story = {
  play: async ({ canvas }) => {
    const headings = canvas.getAllByRole("heading", { level: 2 });
    const lists = canvas.getAllByRole("list");
    for (const [index, layout] of layouts.entries()) {
      const block = headings[index]?.closest(".section-frame-heading");
      const heading = block?.getBoundingClientRect();
      const list = lists[index]?.getBoundingClientRect();
      const line = lists[index]?.previousElementSibling?.getBoundingClientRect();
      if (!block || !heading || !list || !line)
        throw new Error(`Missing split layout elements for ${layout}`);
      const rule = getComputedStyle(block, "::after");
      if (layout === "stacked" || !window.matchMedia("(min-width: 48rem)").matches) {
        await expect(line.height).toBe(1);
        await expect(line.width).toBeCloseTo(list.width);
        await expect(heading.bottom).toBeLessThan(line.top);
        await expect(line.bottom).toBeLessThan(list.top);
        continue;
      }
      await expect(line.height).toBe(0);
      await expect(rule.display).toBe("block");
      await expect(rule.width).toBe("1px");
      await expect(Number.parseFloat(rule.height)).toBeCloseTo(heading.height, 1);
      const right = layout === "aside-right";
      const offset = -Number.parseFloat(right ? rule.insetInlineStart : rule.insetInlineEnd);
      const gap = right ? heading.left - list.right : list.left - heading.right;
      await expect(offset).toBeGreaterThan(0);
      await expect(offset).toBeLessThan(gap / 2);
      await expect(heading.width / (heading.width + list.width)).toBeCloseTo(0.35, 3);
      if (layout === "aside-right") {
        await expect(heading.left).toBeGreaterThan(list.right);
      } else {
        await expect(heading.right).toBeLessThan(list.left);
      }
    }
  },
  render: (args) => (
    <div className="flex w-full max-w-5xl flex-col gap-xl">
      {layouts.map((layout) => (
        <div className="flex flex-col gap-xs" key={layout}>
          <span className="text-xs text-muted-foreground">{layout}</span>
          <SectionSplitLayout {...args} layout={layout} sectionId={`split-work-${layout}`} />
        </div>
      ))}
    </div>
  ),
};
