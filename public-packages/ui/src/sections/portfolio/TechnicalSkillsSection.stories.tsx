import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { TechnicalSkillsSection } from "./TechnicalSkillsSection";

const section = {
  id: "technical-skills-section",
  items: [
    sectionItem("type", "Typography", "Type systems, page grids and optical adjustments.", {
      details: ["InDesign", "Affinity Publisher"],
    }),
    sectionItem("print", "Print production", "Color separations, proofs and preflight checks.", {
      details: ["Risograph", "Letterpress"],
    }),
  ],
  renderer: "cards",
  title: "Tools and techniques",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: TechnicalSkillsSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Portfolio/Technical Skills Section",
} satisfies Meta<typeof TechnicalSkillsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
