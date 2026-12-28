import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";

import { StoryGallery } from "../../../__mocks__/StoryGallery";
import { Button } from "../../../actions/button";
import { type ResolvedTheme, ThemeContext } from "../../providers";
import { ThemeScopeProvider } from "../../providers/theme-scope";
import { ThemeSettingsToggle } from "./ThemeSettingsToggle";

function ThemeExample() {
  const [mode, setMode] = useState<ResolvedTheme>("dark");

  return (
    <ThemeContext.Provider
      value={{ mode, toggle: () => setMode(mode === "dark" ? "light" : "dark") }}
    >
      <div data-resolved-mode={mode}>
        <ThemeSettingsToggle />
      </div>
    </ThemeContext.Provider>
  );
}

const meta = {
  component: ThemeSettingsToggle,
  render: () => <ThemeExample />,
  title: "UI/Theme/Controls/Theme Settings Toggle",
} satisfies Meta<typeof ThemeSettingsToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Direct: Story = {
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Customize appearance" });
    await userEvent.click(button);
    await waitFor(() => expect(screen.getByRole("dialog")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(button).toHaveFocus());
  },
  render: () => <ThemeSettingsToggle trigger={<Button>Customize appearance</Button>} />,
};

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Appearance controls" }));
    await userEvent.click(canvas.getByRole("button", { name: "Switch to light theme" }));
    const trigger = canvas.getByRole("button", { name: "Appearance controls" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Switch to dark theme" })).toBeVisible(),
    );
  },
};

export const Hover: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Appearance controls" });
    await userEvent.hover(trigger);
    const system = await canvas.findByRole("button", { name: "Follow system theme" });
    const light = canvas.getByRole("button", { name: "Switch to light theme" });
    const start = trigger.getBoundingClientRect();
    await expect(system.getBoundingClientRect().x).toBe(start.x);
    await expect(system.getBoundingClientRect().top).toBe(start.bottom);
    await expect(light.getBoundingClientRect().top).toBe(system.getBoundingClientRect().bottom);
    await userEvent.hover(system);
    const tooltip = await screen.findByRole("tooltip");
    const hint = tooltip.closest("[data-slot=tooltip-content]");
    await waitFor(() => expect(hint?.getAttribute("data-side")).toMatch(/^(left|right)$/));
    await userEvent.click(system);
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    const resolved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    await expect(trigger.closest("[data-resolved-mode]")).toHaveAttribute(
      "data-resolved-mode",
      resolved,
    );
    await expect(trigger).toHaveAccessibleDescription(
      `System, ${resolved === "dark" ? "Dark" : "Light"}`,
    );
    await expect(trigger).toHaveAttribute("data-mode-choice", "system");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{Enter}{Tab}{Enter}");
    await expect(trigger).toHaveAttribute("data-mode-choice", "dark");
    await expect(trigger).toHaveFocus();
  },
};

export const Dismiss: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Appearance controls" });
    const settings = () => canvas.queryByRole("button", { name: "Theme settings" });
    await userEvent.hover(trigger);
    await waitFor(() => expect(settings()).toBeVisible());
    await userEvent.unhover(trigger);
    await waitFor(() => expect(settings()).toBeNull());
    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await expect(settings()).toBeNull();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(settings()).toBeVisible());
    await userEvent.keyboard("{Tab}");
    await screen.findByRole("tooltip");
    await userEvent.keyboard("{Escape}");
    await expect(settings()).toBeNull();
    await expect(trigger).toHaveFocus();
    await expect(screen.queryByRole("tooltip")).toBeNull();
    await userEvent.click(trigger);
    await userEvent.unhover(trigger);
    await waitFor(() => expect(settings()).toBeNull());
    await userEvent.click(trigger);
    await userEvent.click(canvasElement.ownerDocument.body);
    await expect(settings()).toBeNull();
  },
};

export const Settings: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Appearance controls" }));
    await userEvent.click(canvas.getByRole("button", { name: "Theme settings" }));
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Make yourself at home" })).toBeVisible(),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Appearance controls" })).toHaveFocus(),
    );
    await expect(canvas.queryByRole("button", { name: "Theme settings" })).toBeNull();
  },
};

export const WithoutTransitions: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Appearance controls" });
    await userEvent.click(trigger);
    const launcher = trigger.closest(".appearance-launcher");
    const actions = launcher?.querySelector(".appearance-quick-actions");
    if (!launcher || !actions) throw new Error("Missing appearance launcher");
    await expect(getComputedStyle(launcher, "::before").transitionDuration).toBe("0s, 0s");
    await expect(getComputedStyle(actions).transitionDuration).toBe("0s");
    await expect(canvas.getByRole("button", { name: "Theme settings" })).toBeVisible();
  },
  render: () => (
    <ThemeScopeProvider appearance={{ transition: "none" }}>
      <ThemeExample />
    </ThemeScopeProvider>
  ),
};

export const AllVariants: Story = {
  render: () => <StoryGallery stories={{ Default, default: meta, Settings }} />,
};
