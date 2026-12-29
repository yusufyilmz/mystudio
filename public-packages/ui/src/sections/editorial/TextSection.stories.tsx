import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { TextSection } from "./TextSection";

const section = {
  id: "text-section",
  items: [
    sectionItem(
      "paper",
      "Paper choice",
      "We keep a small library of uncoated papers to compare texture, weight and opacity.",
    ),
    sectionItem("quote", "From the workshop", "Choose a paper you want to pick up again."),
  ],
  renderer: "text",
  title: "A note on materials",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: TextSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/Text Section",
} satisfies Meta<typeof TextSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const PullQuote: Story = {
  args: { section: { ...section, options: { layout: "text-pull-quote" } } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Pull Quote", PullQuote],
  ]),
  name: "All variants",
};
