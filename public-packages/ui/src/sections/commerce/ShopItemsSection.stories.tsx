import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { ShopItemsSection } from "./ShopItemsSection";

const section = {
  id: "shop-items-section",
  items: [
    sectionItem("lamp", "Reading lamp", "A brushed metal lamp with an adjustable shade.", {
      imageUrl: "/examples/shop-lamp.svg",
      value: "€85",
    }),
    sectionItem("mug", "Speckled mug", "Wheel-thrown stoneware, glazed by hand.", {
      imageUrl: "/examples/shop-mug.svg",
      value: "€24",
    }),
    sectionItem("vase", "Stem vase", "A small vase for a few stems.", {
      imageUrl: "/examples/shop-vase.svg",
      value: "€38",
    }),
  ],
  renderer: "cards",
  title: "Objects for the home",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: ShopItemsSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Commerce/Shop Items Section",
} satisfies Meta<typeof ShopItemsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
