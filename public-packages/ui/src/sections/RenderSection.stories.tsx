import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../__mocks__/SectionStoryGallery";
import { RenderSection } from "./RenderSection";

const meta = {
  args: {
    section: {
      id: "visitor-guide",
      items: [],
      options: { description: "What to know before your first workshop." },
      renderer: "text",
      sectionType: "heading",
      title: "Visitor guide",
      visible: true,
    },
  },
  component: RenderSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Render Section",
} satisfies Meta<typeof RenderSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const RegisteredCallToAction: Story = {
  args: {
    section: {
      id: "book-a-workshop",
      items: [
        { body: "", id: "view-dates", title: "View dates", url: "https://example.com/workshops" },
      ],
      options: { description: "Join us for an afternoon in the print room." },
      renderer: "cards",
      sectionType: "cta",
      title: "Book a workshop",
      visible: true,
    },
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Registered Call To Action", RegisteredCallToAction],
  ]),
  name: "All variants",
};
