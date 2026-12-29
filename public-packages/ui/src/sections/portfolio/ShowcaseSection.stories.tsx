import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { ShowcaseSection } from "./ShowcaseSection";

const section = {
  id: "showcase-section",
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
  title: "Publication templates",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: ShowcaseSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Portfolio/Showcase Section",
} satisfies Meta<typeof ShowcaseSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const TemplateGallery: Story = {
  args: {
    eyebrow: "Paper House editions",
    layout: "template-gallery",
    templateActions: {
      orbit: { start: { href: "https://example.com/templates/orbit", label: "Use Orbit" } },
    },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Template Gallery", TemplateGallery],
  ]),
  name: "All variants",
};
