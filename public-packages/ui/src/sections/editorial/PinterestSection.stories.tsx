import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { PinterestSection } from "./PinterestSection";

const section = {
  id: "pinterest-section",
  items: [
    sectionItem("paper", "Paper and pattern", "Cut-paper shapes and print ideas.", {
      imageUrl: "/examples/form-study.svg",
      url: "https://www.pinterest.com/paperhouse/",
    }),
  ],
  renderer: "cards",
  title: "Studio inspiration boards",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: PinterestSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/Pinterest Section",
} satisfies Meta<typeof PinterestSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
