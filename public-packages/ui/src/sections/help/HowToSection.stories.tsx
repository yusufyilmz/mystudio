import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { HowToSection } from "./HowToSection";

const section = {
  id: "how-to-section",
  items: [
    sectionItem(
      "fold",
      "Fold the sheets",
      "Fold the paper in half and sharpen the crease with a bone folder.",
    ),
    sectionItem("sew", "Sew the spine", "Thread the needle and sew through the three holes."),
    sectionItem("trim", "Trim the cover", "Trim the cover flush with the folded pages."),
  ],
  options: { description: "Make a three-hole pamphlet binding in an afternoon." },
  renderer: "steps",
  title: "Bind a notebook",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: HowToSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Help/How To Section",
} satisfies Meta<typeof HowToSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const ScrollOrbit: Story = {
  args: { section: { ...section, options: { ...section.options, layout: "how-to-scroll-orbit" } } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Scroll Orbit", ScrollOrbit],
  ]),
  name: "All variants",
};
