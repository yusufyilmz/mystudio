import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, spyOn } from "storybook/test";

import { sectionWidthVariants } from "../../__mocks__/SectionStoryGallery";
import { sectionItem } from "../section-stories.fixtures";
import type { SectionProps } from "../types";
import { QuickstartSection } from "./QuickstartSection";

const section = {
  id: "quickstart-section",
  items: [
    sectionItem("install", "Install dependencies", "Run this from the project folder.", {
      code: "pnpm install",
    }),
    sectionItem("start", "Start the preview", "Open the local address printed in the terminal.", {
      code: "pnpm dev",
    }),
  ],
  renderer: "steps",
  title: "Start the example project",
  visible: true,
} satisfies SectionProps["section"];

const meta = {
  args: { section },
  component: QuickstartSection,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Help/Quickstart Section",
} satisfies Meta<typeof QuickstartSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {
  play: async ({ canvas, userEvent }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    try {
      await userEvent.click(
        canvas.getByRole("button", { name: "Copy command: Install dependencies" }),
      );
      await expect(write).toHaveBeenCalledWith("pnpm install");
      await expect(await canvas.findByText("Copied", { exact: true })).toBeVisible();
    } finally {
      write.mockRestore();
    }
  },
};

export const Variants: Story = sectionWidthVariants(meta);
