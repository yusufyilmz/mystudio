import type { Meta, StoryObj } from "@storybook/react-vite";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { InstagramSection } from "./InstagramSection";

const section = {
  id: "instagram-section",
  items: [
    sectionItem("proofs", "Fresh proofs", "Two-color proofs drying after a morning on press.", {
      imageUrl: "/examples/orbit-brand.svg",
      url: "https://www.instagram.com/p/ExamplePrint/",
    }),
  ],
  renderer: "cards",
  title: "From the photo journal",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: InstagramSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Editorial/Instagram Section",
} satisfies Meta<typeof InstagramSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {};

export const Variants: Story = sectionWidthVariants(meta);
