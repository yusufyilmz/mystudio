import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { CustomSection } from "./CustomSection";

const section = {
  id: "custom-section",
  items: [
    sectionItem("layout", "Layout tests", "Three early page grids, tested with long captions.", {
      imageUrl: "/examples/atlas-interface.svg",
    }),
    sectionItem("colors", "Color swatches", "Two inks on natural and bright-white stocks.", {
      imageUrl: "/examples/form-study.svg",
    }),
  ],
  renderer: "cards",
  title: "Notes from development",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: CustomSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Structure/Custom Section",
} satisfies Meta<typeof CustomSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const Notebook: Story = {
  args: { section: { ...section, options: { layout: "custom-notebook" } } },
};

const SpecimenBoard: Story = {
  args: {
    section: { ...section, options: { layout: "custom-specimen-board" } },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Notebook", Notebook],
    ["Specimen Board", SpecimenBoard],
  ]),
  name: "All variants",
};
