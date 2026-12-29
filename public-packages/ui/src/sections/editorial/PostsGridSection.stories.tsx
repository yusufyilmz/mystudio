import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { journalPosts } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { PostsGridSection } from "./PostsGridSection";

const section = {
  id: "posts-grid-section",
  items: journalPosts,
  renderer: "cards",
  title: "From the journal",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: PostsGridSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/Posts Grid Section",
} satisfies Meta<typeof PostsGridSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const FeaturedArticle: Story = {
  args: { layout: "featured-article" },
};

const IssueIndex: Story = {
  args: { layout: "issue-index" },
};

const FilteredIndex: Story = {
  args: { archiveCategories: ["Process", "Materials"], layout: "filtered-index" },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Materials" }));
    await expect(
      canvas.getByRole("heading", { name: "Choosing paper for a small edition" }),
    ).toBeVisible();
    await expect(
      canvas.queryByRole("heading", { name: "Before the first print" }),
    ).not.toBeInTheDocument();
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Featured Article", FeaturedArticle],
    ["Issue Index", IssueIndex],
    ["Filtered Index", FilteredIndex],
  ]),
  name: "All variants",
};
