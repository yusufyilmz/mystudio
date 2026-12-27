import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { DemoSections, ScrollDemo } from "../../__mocks__/Scroll.fixtures";
import { StoryGallery } from "../../__mocks__/StoryGallery";
import { ScrollProgress } from "./ScrollProgress";

const meta = {
  component: ScrollProgress,
  id: "ui-effects-scroll-scroll-progress",
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Feedback/Progress/Scroll Progress",
} satisfies Meta<typeof ScrollProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InAScrollingBox: Story = {
  play: async ({ canvas, canvasElement }) => {
    const box = canvas.getByTestId("scroll-demo");
    const bar = canvasElement.querySelector<HTMLElement>("[data-scroll-progress]");
    box.scrollTop = box.scrollHeight;
    await waitFor(() => expect(bar?.style.getPropertyValue("--scroll-progress")).toBe("1"));
  },
  render: () => (
    <ScrollDemo>
      <ScrollProgress />
      <DemoSections />
    </ScrollDemo>
  ),
};

export const AllVariants: Story = {
  render: () => <StoryGallery stories={{ default: meta, InAScrollingBox }} wide />,
};
