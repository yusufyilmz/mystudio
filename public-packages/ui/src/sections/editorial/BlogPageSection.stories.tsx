import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { journalPosts } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { BlogPageSection } from "./BlogPageSection";

const section = {
  id: "blog-page-section",
  items: journalPosts,
  options: { description: "Notes on printing, binding and working with artists." },
  renderer: "cards",
  title: "Studio journal",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: BlogPageSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/Blog Page Section",
} satisfies Meta<typeof BlogPageSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const FeaturedAndArchive: Story = {
  args: { section: { ...section, options: { ...section.options, layout: "blog-featured" } } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Featured And Archive", FeaturedAndArchive],
  ]),
  name: "All variants",
};
