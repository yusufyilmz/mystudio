import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { MealSection } from "./MealSection";

const meta = {
  args: {
    access: "edit",
    description: "One bowl with fresh fruit.",
    emptyLabel: "No ingredients planned",
    eyebrow: "Breakfast · 08:00",
    items: [
      { checked: true, detail: "50 g", id: "oats", title: "Rolled oats" },
      { checked: false, detail: "150 ml", id: "milk", title: "Oat milk" },
      { checked: "indeterminate", detail: "60 g", id: "fruit", title: "Blueberries" },
    ],
    labels: { logged: "Logged", markEaten: "Mark eaten", undo: "Undo meal log" },
    logged: false,
    loggedDescription: "Breakfast logged for today.",
    onItemChange: fn(),
    onLoggedChange: fn(),
    title: "Overnight oats",
  },
  component: MealSection,
  id: "pageforge-fitness-meal",
  parameters: { layout: "fullscreen" },
  render: function Host(args) {
    const [logged, log] = useState(args.logged);
    const [items, update] = useState(args.items);
    return (
      <MealSection
        {...args}
        items={items}
        logged={logged}
        onItemChange={(id, checked) => {
          args.onItemChange?.(id, checked);
          update(items.map((item) => (item.id === id ? { ...item, checked } : item)));
        }}
        onLoggedChange={(next) => {
          args.onLoggedChange?.(next);
          log(next);
        }}
      />
    );
  },
  title: "UI/Sections/Fitness/Meal Section",
} satisfies Meta<typeof MealSection>;
export default meta;
type Story = StoryObj<typeof meta>;
const Checklist: Story = {
  play: async ({ canvas, userEvent, args }) => {
    const milk = canvas.getByRole("checkbox", { name: "Oat milk" });
    milk.focus();
    await userEvent.keyboard(" ");
    await expect(milk).toBeChecked();
    await expect(args.onItemChange).toHaveBeenCalledWith("milk", true);
    await userEvent.click(canvas.getByRole("button", { name: "Mark eaten" }));
    await expect(args.onLoggedChange).toHaveBeenCalledWith(true);
    await expect(canvas.getByText("Breakfast logged for today.")).toBeVisible();
  },
};
const Logged: Story = {
  args: { logged: true },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-93.75" data-testid="phone">
        <Story />
      </div>
    ),
  ],
  globals: { mode: "dark" },
  play: async ({ canvas, userEvent, args }) => {
    const phone = canvas.getByTestId("phone");
    await phone.ownerDocument.fonts.ready;
    await expect(phone.scrollWidth).toBeLessThanOrEqual(phone.clientWidth);
    await expect(canvas.queryByRole("checkbox")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Undo meal log" }));
    await expect(args.onLoggedChange).toHaveBeenCalledWith(false);
    await expect(canvas.getByRole("checkbox", { name: "Rolled oats" })).toBeChecked();
  },
};
const Empty: Story = { args: { items: [] } };
const Pending: Story = { args: { pending: true } };
const ReadOnly: Story = { args: { access: "read" } };

export const AllVariants: Story = {
  ...SectionStoryGallery(meta, [
    ["Checklist", Checklist],
    ["Logged", Logged],
    ["Empty", Empty],
    ["Pending", Pending],
    ["Read Only", ReadOnly],
  ]),
  parameters: { layout: "padded" },
};
