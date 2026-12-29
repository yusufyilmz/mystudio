import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { FeaturesSection } from "./FeaturesSection";

const section = {
  id: "features-section",
  items: [
    sectionItem("filter", "Filter an archive", "Find an edition by its artist, title or year.", {
      featureIcon: "filter",
      imageUrl: "/examples/atlas-interface.svg",
    }),
    sectionItem("save", "Save editions", "Keep a shortlist of editions to revisit.", {
      featureIcon: "bookmark",
    }),
    sectionItem("share", "Share the collection", "Send a direct link to your archive.", {
      featureIcon: "link",
    }),
  ],
  options: { layout: "features-bento" },
  renderer: "cards",
  title: "Built for independent publishers",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: FeaturesSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Services/Features Section",
} satisfies Meta<typeof FeaturesSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const Walkthrough: Story = {
  args: {
    section: { ...section, options: { ...section.options, layout: "features-walkthrough" } },
  },
};

const Cards: Story = {
  args: { section: { ...section, options: {} } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Walkthrough", Walkthrough],
    ["Cards", Cards],
  ]),
  name: "All variants",
};
