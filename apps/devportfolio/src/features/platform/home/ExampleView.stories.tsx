import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { examples } from "@/config/home/examples";
import { previewWebsite } from "@/features/portfolio/editor/preview";

import { ExampleView } from "./ExampleView";

const sample = examples[0];
const meta = {
  args: {
    appearance: sample.profile.appearance,
    examplesHref: "/#examples",
    locale: "en",
    pdfHref: `${sample.href}/cv.pdf`,
    preview: previewWebsite(sample.profile, sample.href.slice(1), true),
    startHref: `/start?layout=${sample.type}&lang=en`,
  },
  component: ExampleView,
  parameters: { layout: "fullscreen" },
  title: "Devportfolio/Platform/Home/Example View",
} satisfies Meta<typeof ExampleView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = {};
export const TurkishPhone: Story = {
  args: {
    examplesHref: "/tr#examples",
    locale: "tr",
    startHref: `/start?layout=${sample.type}&lang=tr`,
  },
  globals: { viewport: { value: "phone" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Bu düzeni kullan" })).toHaveAttribute(
      "href",
      `/start?layout=${sample.type}&lang=tr`,
    );
    await expect(
      canvas.getByRole("region", { name: "Kurgusal portfolyo ve örnek CV" }),
    ).toHaveAttribute("data-keep-skip-link");
  },
};
