import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { ThemeScopeProvider } from "../providers/theme-scope";
import { ThemePreviewFrame } from "./PreviewTheme";

const meta = {
  args: {
    accent: "cyan",
    children: (
      <div className="p-xl">
        <h3 className="m-0">Selected work</h3>
        <p className="text-primary">Design and development</p>
      </div>
    ),
    theme: "studio",
  },
  component: ThemePreviewFrame,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Theme/Preview/Preview Theme",
} satisfies Meta<typeof ThemePreviewFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Flat: Story = { args: { accent: "orange", flat: true, theme: "paper" } };

export const Variants: Story = {
  render: (args) => (
    <div className="grid gap-xl">
      <ThemePreviewFrame {...args} />
      <ThemePreviewFrame {...args} accent="orange" flat theme="paper" />
    </div>
  ),
};

export const NestedAppearance: Story = {
  play: async ({ canvas }) => {
    const darkPreview = canvas.getByTestId("dark-preview");
    const lightPreview = canvas.getByTestId("light-preview");
    const dark = getComputedStyle(darkPreview);
    const light = getComputedStyle(lightPreview);
    const darkAccent = within(darkPreview).getByText("Design and development");
    const lightAccent = within(lightPreview).getByText("Design and development");
    await expect(dark.backgroundColor).toBe("rgb(9, 15, 26)");
    await expect(light.backgroundColor).toBe("rgb(246, 248, 251)");
    await expect(getComputedStyle(darkAccent).color).toBe("rgb(103, 216, 231)");
    await expect(getComputedStyle(lightAccent).color).toBe("rgb(13, 110, 132)");
    await expect(dark.boxShadow).toMatch(/\/ 0\)|transparent|^none$/);
  },
  render: (args) => (
    <ThemeScopeProvider appearance={{ shadow: "none" }} mode="dark">
      <div className="grid gap-xl p-lg">
        <ThemePreviewFrame {...args} data-testid="dark-preview" />
        <ThemeScopeProvider mode="light">
          <ThemePreviewFrame {...args} data-testid="light-preview" />
        </ThemeScopeProvider>
      </div>
    </ThemeScopeProvider>
  ),
};
