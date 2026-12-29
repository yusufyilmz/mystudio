import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { TeamSection } from "./TeamSection";

const section = {
  id: "team-section",
  items: [
    sectionItem("mara", "Mara Ellis", "Works with artists on new editions.", {
      value: "Printmaker",
    }),
    sectionItem("robin", "Robin Chen", "Leads workshops and binds the studio’s short runs.", {
      value: "Bookbinder",
    }),
    sectionItem("leah", "Leah Hart", "Keeps the production calendar on track.", {
      value: "Studio producer",
    }),
  ],
  options: { columns: 3 },
  renderer: "cards",
  title: "The people behind the press",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: TeamSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Identity/Team Section",
} satisfies Meta<typeof TeamSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
