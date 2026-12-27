import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bold, Italic, Underline } from "lucide-react";
import { expect, fn, waitFor } from "storybook/test";

import { StoryGallery } from "../../__mocks__/StoryGallery";
import { ToggleGroup, ToggleGroupItem } from "./index";

const meta = {
  component: ToggleGroup,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  title: "UI/Actions/Toggle Group",
} satisfies Meta<typeof ToggleGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  args: {
    "aria-label": "Alignment",
    children: [
      <ToggleGroupItem key="left" value="left">
        Left
      </ToggleGroupItem>,
      <ToggleGroupItem key="center" value="center">
        Center
      </ToggleGroupItem>,
      <ToggleGroupItem key="right" value="right">
        Right
      </ToggleGroupItem>,
    ],
    defaultValue: "center",
    type: "single",
  },
};

export const Multiple: Story = {
  args: {
    "aria-label": "Formatting",
    children: [
      <ToggleGroupItem aria-label="Bold" key="bold" value="bold">
        <Bold />
      </ToggleGroupItem>,
      <ToggleGroupItem aria-label="Italic" key="italic" value="italic">
        <Italic />
      </ToggleGroupItem>,
      <ToggleGroupItem aria-label="Underline" key="underline" value="underline">
        <Underline />
      </ToggleGroupItem>,
    ],
    defaultValue: ["bold"],
    type: "multiple",
    variant: "outline",
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(canvas.getByRole("button", { name: "Italic" })).toHaveFocus());
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getAllByRole("button", { pressed: true })).toHaveLength(2);
  },
};

export const Disabled: Story = {
  args: { ...Single.args, disabled: true },
};

const options = [
  { label: "All", value: "all" },
  { label: "Drafts", value: "drafts" },
  { label: "Published", value: "published" },
];

export const Required: Story = {
  args: { "aria-label": "Show", onValueChange: fn(), options, type: "required" },
  play: async ({ canvas, args, userEvent }) => {
    const all = canvas.getByRole("radio", { name: "All" });
    await userEvent.click(all);
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{ArrowRight>}");
    await waitFor(() => expect(canvas.getByRole("radio", { name: "Drafts" })).toBeChecked());
    await userEvent.keyboard("{/ArrowRight}");
    await expect(args.onValueChange).toHaveBeenCalledWith("drafts");
    await userEvent.click(all);
  },
};

export const RequiredButtons: Story = {
  args: {
    "aria-label": "Show",
    onValueChange: fn(),
    options: options.map((option) => ({ ...option, disabled: option.value === "published" })),
    presentation: "buttons",
    type: "required",
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    const all = canvas.getByRole("button", { name: "All" });
    const drafts = canvas.getByRole("button", { name: "Drafts" });
    await expect(all).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(drafts).toHaveFocus());
    await expect(all).toHaveAttribute("aria-pressed", "true");
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await expect(args.onValueChange).toHaveBeenCalledWith("drafts");
    await expect(drafts).toHaveAttribute("aria-pressed", "true");
  },
};

export const AllVariants: StoryObj = {
  render: () => (
    <StoryGallery
      stories={{ Disabled, default: meta, Multiple, Required, RequiredButtons, Single }}
    />
  ),
};
