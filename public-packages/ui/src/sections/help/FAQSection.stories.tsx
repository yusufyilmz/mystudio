import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { FAQSection } from "./FAQSection";

const section = {
  id: "faqsection",
  items: [
    sectionItem(
      "supplies",
      "Do I need to bring materials?",
      "Paper, thread and tools are included.",
    ),
    sectionItem("experience", "Can beginners join?", "Yes. No previous experience is required."),
  ],
  renderer: "accordion",
  title: "Workshop questions",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: FAQSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Help/FAQ Section",
} satisfies Meta<typeof FAQSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ canvas, userEvent }) => {
    const question = canvas.getByText("Do I need to bring materials?", { selector: "summary" });
    await userEvent.click(question);
    await expect(question.closest("details")).toHaveAttribute("open");
    await expect(canvas.getByText("Paper, thread and tools are included.")).toBeVisible();
  },
};

const Reversed: Story = {
  args: { section: { ...section, options: { layout: "faq-reversed" } } },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Reversed", Reversed],
  ]),
  name: "All variants",
};
