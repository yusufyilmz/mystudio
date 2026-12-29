import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { CollectionDetail } from "./CollectionContent";

const meta = {
  args: {
    entry: {
      body: "We’ll fold, pierce and sew the pages before cutting a colored paper cover.",
      period: "Saturday, 18 April · 10:00–13:00",
      summary: "Make a notebook with a three-hole binding.",
      title: "Hand-sewn notebooks",
      value: "€45",
    },
  },
  component: CollectionDetail,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Composition/Collection Detail",
} satisfies Meta<typeof CollectionDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

const Default: Story = {};

const Article: Story = { args: { article: true } };

export const AllVariants: Story = {
  ...SectionStoryGallery(meta, [
    ["AllVariants", Default],
    ["Article", Article],
  ]),
  name: "All variants",
};
