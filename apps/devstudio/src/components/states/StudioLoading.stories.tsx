import type { Meta, StoryObj } from "@storybook/react-vite";

import { StudioLoading } from "./StudioLoading";

const meta = { args: { label: "Loading Studio…" }, component: StudioLoading } satisfies Meta<
  typeof StudioLoading
>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
