import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { TimelineSection } from "./TimelineSection";

const section = {
  id: "timeline-section",
  items: [
    sectionItem("first", "First edition", "Printed 80 copies with a local poetry group.", {
      period: "2018",
    }),
    sectionItem("space", "Opened Paper House", "Moved production into a shared workshop.", {
      period: "2021",
    }),
    sectionItem(
      "workshops",
      "Started monthly workshops",
      "Introduced beginner sessions in bookbinding and print.",
      { period: "2024" },
    ),
  ],
  renderer: "timeline",
  title: "From first edition to open studio",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { highlightedItemId: "space", section },
  component: TimelineSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Portfolio/Timeline Section",
} satisfies Meta<typeof TimelineSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const OriginalHeading: Story = {
  args: { eyebrow: "Studio history", heading: "original" },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Original Heading", OriginalHeading],
  ]),
  name: "All variants",
};
