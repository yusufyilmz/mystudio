import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { type ResolvedTheme, ThemeContext, ThemeScopeProvider } from "../../providers";
import { ThemeModeToggle, type ThemeModeToggleProps } from "./ThemeModeToggle";

function Example({ initialMode, ...props }: ThemeModeToggleProps & { initialMode: ResolvedTheme }) {
  const [mode, setMode] = useState(initialMode);
  const toggle = () => setMode(mode === "light" ? "dark" : "light");
  return (
    <ThemeContext.Provider value={{ mode, toggle }}>
      <ThemeScopeProvider className="bg-background p-md text-foreground" mode={mode}>
        <ThemeModeToggle {...props} />
      </ThemeScopeProvider>
    </ThemeContext.Provider>
  );
}

const meta = {
  component: ThemeModeToggle,
  parameters: { layout: "centered" },
  render: (args, { globals }) => (
    <Example {...args} initialMode={globals.mode === "dark" ? "dark" : "light"} />
  ),
  tags: ["autodocs"],
  title: "UI/Theme/Controls/Theme Mode Toggle",
} satisfies Meta<typeof ThemeModeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {
  globals: { mode: "light" },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button");
    const moon = button.querySelector(".lucide-moon");
    const sun = button.querySelector(".lucide-sun");
    await expect(button).toHaveAccessibleName("Switch to dark theme");
    await expect(moon).toBeVisible();
    await expect(sun).not.toBeVisible();
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(button).toHaveAccessibleName("Switch to light theme");
    await expect(sun).toBeVisible();
    await expect(moon).not.toBeVisible();
    await userEvent.click(button);
    await expect(moon).toBeVisible();
  },
};

export const Dark: Story = {
  args: { label: "Temayı değiştir" },
  globals: { mode: "dark", theme: "winter" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Temayı değiştir" });
    await expect(button.querySelector(".lucide-sun")).toBeVisible();
    await expect(button.querySelector(".lucide-moon")).not.toBeVisible();
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex gap-md">
      <Example initialMode="light" />
      <Example initialMode="dark" {...Dark.args} />
    </div>
  ),
};
