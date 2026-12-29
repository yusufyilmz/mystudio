import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../__mocks__/SectionStoryGallery";
import { research } from "../section/SectionViews.fixtures";
import { SectionGrid } from "../section/section-grid";
import { CollectionFrame } from "./CollectionFrame";

const meta = {
  args: {
    children: <SectionGrid {...research} />,
    section: {
      id: "custom-library",
      options: { alignment: "left", columns: 3, description: "A simpler way to reserve a book." },
      title: "Library research",
    },
    type: "projects",
    view: "projects",
  },
  component: CollectionFrame,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Collection Frame",
} satisfies Meta<typeof CollectionFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

const Default: Story = {};
const WithoutDescription: Story = {
  args: { section: { ...meta.args.section, options: undefined } },
};

export const AllVariants: Story = {
  ...SectionStoryGallery(meta, [
    ["AllVariants", Default],
    ["Without Description", WithoutDescription],
  ]),
};
