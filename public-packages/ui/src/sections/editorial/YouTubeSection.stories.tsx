import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { YouTubeSection } from "./YouTubeSection";

const section = {
  id: "you-tube-section",
  items: [
    sectionItem(
      "tour",
      "On the print floor",
      "A short introduction to the studio and its equipment.",
      { imageUrl: "/examples/blog-cover.svg", url: "https://www.youtube.com/watch?v=example1234" },
    ),
  ],
  renderer: "cards",
  title: "Workshop videos",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: YouTubeSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/YouTube Section",
} satisfies Meta<typeof YouTubeSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
