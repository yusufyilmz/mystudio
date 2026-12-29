import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { SectionStoryGallery } from "../../__mocks__/SectionStoryGallery";
import { ContactForm } from "./ContactForm";

const meta = {
  args: { email: "studio@example.com", language: "en" },
  component: ContactForm,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Sections/Contact/Contact Form",
} satisfies Meta<typeof ContactForm>;

export default meta;
type Story = StoryObj<typeof meta>;

const DefaultExample: Story = {
  play: async ({ canvas, userEvent }) => {
    const subject = canvas.getByRole("textbox", { name: "Subject" });
    await userEvent.type(subject, "Print quote");
    await expect(subject).toHaveValue("Print quote");
  },
};

const Preview: Story = {
  args: { preview: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Open email app" })).toBeDisabled();
  },
};

export const Default: Story = {
  ...SectionStoryGallery(meta, [
    ["Default", DefaultExample],
    ["Preview", Preview],
  ]),
  name: "All variants",
};
