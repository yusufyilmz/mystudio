import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { TabsSection } from "./TabsSection";

const section = {
  id: "tabs-section",
  items: [
    sectionItem("overview", "Overview", "A searchable archive of local design work.", {
      period: "Brief",
    }),
    sectionItem("result", "Result", "The collection launched with 120 catalogued objects.", {
      imageUrl: "/examples/atlas-interface.svg",
      period: "Launch",
    }),
  ],
  renderer: "tabs",
  title: "Inside the Atlas project",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { eyebrow: "Case study", section },
  component: TabsSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Structure/Tabs Section",
} satisfies Meta<typeof TabsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ canvas, userEvent }) => {
    const overview = canvas.getByRole("tab", { name: "Overview" });
    await userEvent.click(overview);
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Result" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      canvas.getByText("The collection launched with 120 catalogued objects."),
    ).toBeVisible();
  },
};

const PreselectedResult: Story = {
  args: { defaultSelectedItemId: "result" },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Preselected Result", PreselectedResult],
  ]),
  name: "All variants",
};
