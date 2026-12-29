import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { ProjectsSectionPresentation } from "./ProjectsSectionPresentation";

const section = {
  id: "projects-section-presentation",
  items: [
    sectionItem(
      "orbit",
      "Orbit Press identity",
      "A modular identity for a small poetry publisher.",
      { imageUrl: "/examples/orbit-brand.svg", url: "https://example.com/orbit" },
    ),
    sectionItem(
      "atlas",
      "Atlas archive",
      "A searchable visual archive for a local design collection.",
      { imageUrl: "/examples/atlas-interface.svg", url: "https://example.com/atlas" },
    ),
  ],
  renderer: "cards",
  title: "Selected projects",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: ProjectsSectionPresentation,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Portfolio/Projects Section",
} satisfies Meta<typeof ProjectsSectionPresentation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
