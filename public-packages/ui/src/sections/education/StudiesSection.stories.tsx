import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { StudiesSection } from "./StudiesSection";

const section = {
  id: "studies-section",
  items: [
    sectionItem("design", "BA Graphic Design", "Editorial design, typography and visual systems.", {
      period: "2019–2022",
      value: "Northbank School of Art",
    }),
    sectionItem("binding", "Bookbinding intensive", "Hand-sewn bindings and case construction.", {
      period: "Summer 2024",
      value: "Paper House",
    }),
  ],
  renderer: "list",
  title: "Education and training",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: StudiesSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Education/Studies Section",
} satisfies Meta<typeof StudiesSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
