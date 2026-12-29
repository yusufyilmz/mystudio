import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { StatsSection } from "./StatsSection";

const section = {
  id: "stats-section",
  items: [
    sectionItem("books", "Editions printed", "Books, zines and exhibition catalogues.", {
      value: "48",
    }),
    sectionItem("artists", "Artists supported", "Artists and publishers we’ve worked with.", {
      value: "26",
    }),
    sectionItem("workshops", "Workshops taught", "Small-group sessions in the studio.", {
      value: "18",
    }),
  ],
  renderer: "cards",
  title: "Paper House in numbers",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: StatsSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Trust/Stats Section",
} satisfies Meta<typeof StatsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const MetricIndex: Story = {
  args: { section: { ...section, options: { layout: "stats-metric-index" } } },
};

const SummaryBand: Story = {
  args: { section: { ...section, options: { layout: "stats-summary-band" } } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Metric Index", MetricIndex],
    ["Summary Band", SummaryBand],
  ]),
  name: "All variants",
};
