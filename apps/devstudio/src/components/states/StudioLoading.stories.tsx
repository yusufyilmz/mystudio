import type { Meta, StoryObj } from "@storybook/react-vite";

import { StudioLoading } from "./StudioLoading";

const meta = {
  args: { label: "Loading Studio…" },
  component: StudioLoading,
  title: "App/States/Studio Loading",
} satisfies Meta<typeof StudioLoading>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
