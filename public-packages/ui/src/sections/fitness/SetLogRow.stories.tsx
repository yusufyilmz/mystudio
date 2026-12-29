import type { Meta, StoryObj } from "@storybook/react-vite";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { SetLogRow } from "./SetDetail";

const meta = {
  args: { detail: "8 reps · 16 kg", label: "Set 2", state: "Completed" },
  component: SetLogRow,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Fitness/Set Log Row",
} satisfies Meta<typeof SetLogRow>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {};

const Skipped: Story = { args: { detail: "No reps recorded", state: "Skipped" } };

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Skipped", Skipped],
  ]),
  name: "All variants",
};
