import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { SetDetail } from "./SetDetail";

const meta = {
  args: {
    access: "edit",
    context: "Set 2 of 3",
    inputs: { load: "16", loadLabel: "Load (kg)", onChange: fn(), reps: "", repsLabel: "Reps" },
    mode: "entry",
    value: "Goblet squat",
  },
  component: SetDetail,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Fitness/Set Detail",
} satisfies Meta<typeof SetDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("spinbutton", { name: "Reps" }), "8");
    await expect(args.inputs?.onChange).toHaveBeenCalledWith({ reps: "8" });
  },
};

const ReadOnly: Story = {
  args: { access: "read" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("spinbutton", { name: "Reps" })).toBeDisabled();
  },
};

const Rest: Story = {
  args: { detail: "Rest before set 3.", mode: "rest", value: "01:30" },
};

const Logged: Story = {
  args: { detail: "16 kg", mode: "logged", value: "8 reps" },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Read Only", ReadOnly],
    ["Rest", Rest],
    ["Logged", Logged],
  ]),
  name: "All variants",
};
