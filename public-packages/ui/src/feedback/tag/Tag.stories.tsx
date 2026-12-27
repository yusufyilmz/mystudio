import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Tag, type TagProps } from "./Tag";
import { RemovableTag, SelectableTag, TagComparison, tagSizes, tagVariants } from "./Tag.fixtures";

const meta = {
  args: { label: "Website" },
  argTypes: {
    focused: { control: "boolean" },
    presentation: { control: "select", options: ["tag", "chip"] },
    selected: { control: "boolean" },
    size: { control: "select", options: tagSizes },
    variant: {
      control: "select",
      options: tagVariants,
    },
  },
  component: Tag,
  id: "ui-feedback-tag",
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  title: "UI/Feedback/Tag",
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

const sizes = (args: TagProps) =>
  tagSizes.map((size) => [`Size ${size.toUpperCase()}`, { ...args, size }] as const);

const variants = (args: TagProps) =>
  tagVariants.map((variant) => [variant, { ...args, variant }] as const);

const shiny = { label: "Featured", shiny: true, variant: "brand" } as const;

export const Default: Story = {
  args: { onRemove: fn() },
  render: (args) => <TagComparison examples={[["Default", args]]} />,
};

export const Selectable: Story = {
  args: {
    label: "Design",
    onClick: fn(),
    onRemove: fn(),
    presentation: "chip",
    selected: true,
    size: "s",
    variant: "neutral",
  },
  play: async ({ canvas, userEvent, args }) => {
    const filter = canvas.getByRole("button", { name: "Design" });
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await userEvent.tab();
    await expect(filter).toHaveFocus();
    await expect(filter).toHaveStyle({ boxShadow: "none", outlineStyle: "solid" });
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledOnce();
    await userEvent.tab();
    const remove = canvas.getByRole("button", { name: "Remove Design" });
    await expect(remove).toHaveFocus();
    await expect(remove).toHaveStyle({ boxShadow: "none", outlineStyle: "solid" });
    await userEvent.keyboard("{Enter}");
    await expect(args.onRemove).toHaveBeenCalledOnce();
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Variants: Story = {
  render: (args) => <TagComparison examples={variants(args)} />,
};

export const Shiny: Story = {
  args: shiny,
  render: (args) => <TagComparison examples={[["Shiny", args]]} />,
};

export const RemovalAndRestoration: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Remove Portfolio" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.queryByText("Portfolio")).not.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Restore tag" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("Portfolio")).toBeVisible();
  },
  render: () => <RemovableTag />,
};

export const Sizes: Story = {
  render: (args) => <TagComparison examples={sizes(args)} />,
};

export const AllVariants: Story = {
  parameters: { layout: "padded" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("columnheader", { name: "Tag" })).toBeVisible();
    await expect(canvas.getByRole("columnheader", { name: "Chip" })).toBeVisible();
    for (const row of canvas.getAllByRole("row").slice(1)) {
      await expect(row.querySelector('[data-presentation="tag"]')).toBeVisible();
      await expect(row.querySelector('[data-presentation="chip"]')).toBeVisible();
    }
  },
  render: (args) => (
    <TagComparison
      examples={[
        ...variants(args),
        ...sizes(args),
        ["Shiny", shiny],
        ["Selected", { label: "Research", selected: true }],
        ["Unselected", { label: "Design", selected: false }],
        ["Focused", { focused: true, label: "Code", selected: false }],
      ]}
      showRemoval
    />
  ),
};

export const ChipStates: Story = {
  render: () => (
    <div className="flex flex-wrap gap-s">
      <Tag label="Design" onClick={fn()} presentation="chip" selected />
      <Tag label="Code" onClick={fn()} presentation="chip" selected={false} />
      <Tag focused label="Focused" onClick={fn()} presentation="chip" />
    </div>
  ),
};

export const ChipSelection: Story = {
  play: async ({ canvas, userEvent }) => {
    const chip = canvas.getByRole("button", { name: "Design" });
    await userEvent.tab();
    await expect(chip).toHaveFocus();
    const tag = chip.closest('[data-slot="tag"]');
    await expect(tag).toHaveStyle({
      fontWeight: "400",
      outlineOffset: "-1px",
      outlineStyle: "solid",
    });
    await expect(chip).toHaveStyle({ boxShadow: "none", outlineStyle: "none" });
    await expect(chip).toHaveAttribute("aria-pressed", "false");
    await userEvent.keyboard(" ");
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard(" ");
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  },
  render: () => <SelectableTag label="Design" />,
};
