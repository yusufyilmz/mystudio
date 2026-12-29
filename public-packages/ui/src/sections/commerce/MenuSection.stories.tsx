import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { MenuSection } from "./MenuSection";

const section = {
  id: "menu-section",
  items: [
    sectionItem("toast", "Roasted squash toast", "Whipped ricotta, lemon and toasted pepitas.", {
      details: ["Vegetarian"],
      imageUrl: "/examples/restaurant-dish.svg",
      value: "€9.50",
    }),
    sectionItem("soup", "White bean soup", "Rosemary, white beans and grilled sourdough.", {
      details: ["Vegan"],
      value: "€8.00",
    }),
    sectionItem("coffee", "Filter coffee", "A rotating single-origin roast.", { value: "€3.50" }),
  ],
  options: { description: "The kitchen serves lunch from noon." },
  renderer: "list",
  title: "Lunch at Juniper",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: {
    availability: { soup: "Sold out" },
    categories: [
      { id: "lunch", itemIds: ["toast", "soup"], title: "From the kitchen" },
      { id: "drinks", itemIds: ["coffee"], title: "Drinks" },
    ],
    layout: "grouped-list",
    section,
  },
  component: MenuSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Commerce/Menu Section",
} satisfies Meta<typeof MenuSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const FeaturedDish: Story = {
  args: { layout: "featured" },
  globals: { mode: "dark", theme: "bloom", viewport: { isRotated: false, value: "phone" } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Featured Dish", FeaturedDish],
  ]),
  name: "All variants",
};
