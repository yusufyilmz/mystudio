import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { DishRow } from "./DishRow";

const meta = {
  args: {
    description: "Whipped ricotta, lemon and toasted pepitas.",
    note: "Vegetarian · Contains dairy",
    price: "€9.50",
    title: "Roasted squash toast",
  },
  component: DishRow,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Commerce/Dish Row",
} satisfies Meta<typeof DishRow>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const SoldOut: Story = { args: { availability: "Sold out" } };

const NameOnly: Story = {
  args: { description: undefined, note: undefined, price: undefined, title: "Filter coffee" },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Sold Out", SoldOut],
    ["Name Only", NameOnly],
  ]),
  name: "All variants",
};
