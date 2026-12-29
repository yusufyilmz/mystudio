import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { WorkExperienceSection } from "./WorkExperienceSection";

const section = {
  id: "work-experience-section",
  items: [
    sectionItem("lead", "Print lead", "Managed proofs, schedules and short-run production.", {
      period: "2021–Present",
      value: "Paper House",
    }),
    sectionItem("assistant", "Studio assistant", "Prepared files and assisted with press checks.", {
      period: "2018–2021",
      value: "Northbank Editions",
    }),
  ],
  renderer: "list",
  title: "Experience",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: WorkExperienceSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Portfolio/Work Experience Section",
} satisfies Meta<typeof WorkExperienceSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
