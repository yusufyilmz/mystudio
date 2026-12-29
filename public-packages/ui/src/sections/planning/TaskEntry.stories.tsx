import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { TaskEntry } from "./DailyTasks";
import { planner } from "./planning.fixtures";

const meta = {
  args: { labels: planner.labels, onSave: fn() },
  component: TaskEntry,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Planning/Task Entry",
} satisfies Meta<typeof TaskEntry>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Task title" });
    await userEvent.type(field, "Collect print proofs");
    await userEvent.click(canvas.getByRole("button", { name: "Add task" }));
    await expect(args.onSave).toHaveBeenCalledWith("Collect print proofs", undefined);
    await expect(field).toHaveValue("");
  },
};

const Edit: Story = {
  args: {
    item: { completed: false, id: "proofs", title: "Review print proofs" },
    onFinish: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Task title" });
    await userEvent.clear(field);
    await userEvent.type(field, "Approve print proofs");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledWith("Approve print proofs", "proofs");
    await expect(args.onFinish).toHaveBeenCalledOnce();
  },
};

const ReadOnly: Story = {
  args: { onSave: undefined },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Edit", Edit],
    ["Read Only", ReadOnly],
  ]),
  name: "All variants",
};
