import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { AccordionSection } from "./AccordionSection";

const section = {
  id: "accordion-section",
  items: [
    sectionItem("proof", "Proof the layout", "We review paper, trim and color before printing."),
    sectionItem(
      "print",
      "Print the edition",
      "Each sheet is checked for registration and coverage.",
    ),
  ],
  renderer: "accordion",
  title: "How we make an edition",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { eyebrow: "Production notes", section },
  component: AccordionSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Structure/Accordion Section",
} satisfies Meta<typeof AccordionSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ canvas, userEvent }) => {
    const chapter = canvas.getByRole("button", { name: /proof the layout/i });
    await userEvent.click(chapter);
    await expect(chapter).toHaveAttribute("aria-expanded", "true");
    await expect(
      canvas.getByText("We review paper, trim and color before printing."),
    ).toBeVisible();
  },
};

const InitiallyExpanded: Story = {
  args: { defaultExpandedItemId: "proof" },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Initially Expanded", InitiallyExpanded],
  ]),
  name: "All variants",
};
