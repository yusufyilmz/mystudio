import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { PropertySection } from "./PropertySection";

const section = {
  id: "property-section",
  items: [
    sectionItem("loft", "Harbour loft", "A one-bedroom loft near the ferry terminal.", {
      details: ["1 bedroom", "58 m²"],
      value: "€120 / night",
    }),
    sectionItem("studio", "Courtyard studio", "A ground-floor studio with a private courtyard.", {
      details: ["Studio", "34 m²"],
      value: "€85 / night",
    }),
  ],
  renderer: "cards",
  title: "Places to stay",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: PropertySection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Commerce/Property Section",
} satisfies Meta<typeof PropertySection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
