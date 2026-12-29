import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { ServicesSection } from "./ServicesSection";

const section = {
  id: "services-section",
  items: [
    sectionItem(
      "design",
      "Editorial design",
      "We develop page grids, typography and cover concepts.",
      {
        details: ["Layout", "Cover design"],
        imageUrl: "/examples/services-project.svg",
        value: "From €450",
      },
    ),
    sectionItem("print", "Short-run printing", "Risograph editions printed in one or two colors.", {
      details: ["Paper selection", "Press proof"],
      value: "From €180",
    }),
    sectionItem("binding", "Hand binding", "Sewn bindings for small runs and one-off books.", {
      value: "From €90",
    }),
  ],
  options: {
    description: "Commission an individual service or work with us from design to delivery.",
  },
  renderer: "cards",
  title: "How we can help",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: ServicesSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Services/Services Section",
} satisfies Meta<typeof ServicesSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const Editorial: Story = {
  args: { section: { ...section, options: { ...section.options, layout: "services-editorial" } } },
};

const Packages: Story = {
  args: { section: { ...section, options: { ...section.options, layout: "services-packages" } } },
};

const Index: Story = {
  args: { section: { ...section, options: { ...section.options, layout: "services-index" } } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Editorial", Editorial],
    ["Packages", Packages],
    ["Index", Index],
  ]),
  name: "All variants",
};
