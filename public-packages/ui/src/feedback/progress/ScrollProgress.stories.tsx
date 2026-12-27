import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { DemoSections, ScrollDemo } from "../../__mocks__/Scroll.fixtures";
import { StoryGallery } from "../../__mocks__/StoryGallery";
import { WithScrollControls } from "../../navigation/scroll-controls/WithScrollControls";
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

export const Bottom: Story = {
  args: { position: "bottom" },
  play: async ({ canvas }) => {
    const box = canvas.getByTestId("scroll-demo");
    const bar = box.querySelector<HTMLElement>("[data-scroll-progress]");
    if (!bar) throw new Error("Missing progress line");
    for (const fraction of [0.5, 1]) {
      box.scrollTop = (box.scrollHeight - box.clientHeight) * fraction;
      await waitFor(() =>
        expect(bar.getBoundingClientRect().width / box.clientWidth).toBeCloseTo(fraction),
      );
      await expect(bar.getBoundingClientRect().bottom).toBeCloseTo(
        box.getBoundingClientRect().top + box.clientTop + box.clientHeight,
      );
    }
  },
  render: ({ position }) => (
    <ScrollDemo>
      <WithScrollControls scrollProgress={position}>
        <DemoSections />
      </WithScrollControls>
    </ScrollDemo>
  ),
};

export const AllVariants: Story = {
  play: async ({ canvas, canvasElement }) => {
    const box = canvas.getByTestId("scroll-demo");
    const bar = canvasElement.querySelector<HTMLElement>("[data-scroll-progress]");
    if (!bar) throw new Error("Missing progress line");
    box.scrollTop = ((box.scrollHeight - box.clientHeight) * 2) / 3;
    await waitFor(() =>
      expect(bar.getBoundingClientRect().width / box.clientWidth).toBeCloseTo(2 / 3),
    );
    await expect(getComputedStyle(bar).height).toBe("2px");
    if (!matchMedia("(forced-colors: active)").matches) {
      await expect(getComputedStyle(bar).backgroundImage).toContain("linear-gradient");
    }
  },
  render: () => <StoryGallery stories={{ default: meta, InAScrollingBox }} wide />,
};
