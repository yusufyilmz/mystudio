import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { MenuItem } from "../menu-item";
import {
  Menubar,
  MenubarContent,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarTrigger,
} from "./Menubar";

function EditorMenubar({
  onNewTab,
  section = "all",
}: {
  onNewTab?: () => void;
  section?: "all" | "actions" | "view";
}) {
  const [toolbar, setToolbar] = useState(true);
  const [density, setDensity] = useState("compact");
  return (
    <Menubar>
      {section !== "view" && (
        <>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenuItem onSelect={onNewTab} shortcut="⌘T">
                New tab
              </MenuItem>
              <MenubarSub>
                <MenuItem kind="submenu">Share</MenuItem>
                <MenubarSubContent>
                  <MenuItem>Copy link</MenuItem>
                  <MenuItem>Send a copy</MenuItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenuItem checked={toolbar} kind="checkbox" onCheckedChange={setToolbar}>
                Show toolbar
              </MenuItem>
              <MenuItem disabled>Export…</MenuItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Edit</MenubarTrigger>
            <MenubarContent>
              <MenuItem>Undo</MenuItem>
              <MenuItem>Redo</MenuItem>
            </MenubarContent>
          </MenubarMenu>
        </>
      )}
      {section !== "actions" && (
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup onValueChange={setDensity} value={density}>
              <MenuItem kind="radio" value="comfortable">
                Comfortable
              </MenuItem>
              <MenuItem kind="radio" value="compact">
                Compact view
              </MenuItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenuItem state="destructive">Reset layout</MenuItem>
          </MenubarContent>
        </MenubarMenu>
      )}
      {section === "all" && (
        <MenubarMenu>
          <MenubarTrigger>Help</MenubarTrigger>
        </MenubarMenu>
      )}
    </Menubar>
  );
}

const meta = {
  args: { onNewTab: fn() },
  parameters: { layout: "padded" },
  render: (args) => <EditorMenubar {...args} />,
  tags: ["autodocs"],
  title: "UI/Overlays/Menubar",
} satisfies Meta<{ onNewTab?: () => void }>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const navigationItems = [
  { href: "#overview", label: "Overview" },
  { active: true, href: "#projects", label: "Projects" },
  { href: "#settings", label: "Settings" },
];

export const Navigation: Story = {
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole("list");
    await expect(getComputedStyle(list).backgroundImage).toContain("radial-gradient");
    await expect(canvas.queryByRole("menubar")).toBeNull();
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Overview" })).toHaveFocus();
    await userEvent.tab();
    const current = canvas.getByRole("link", { current: "page", name: "Projects" });
    await expect(current).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Settings" })).toHaveFocus();
    await expect(current.querySelector('[data-layer="border-accent"]')).toBeVisible();
    await expect(current).toHaveAttribute("data-border-accent", "bottom");
    await expect(Number.parseFloat(getComputedStyle(current).letterSpacing)).toBeGreaterThan(0);
    const other = canvas.getByRole("link", { name: "Overview" });
    await userEvent.hover(other);
    await expect(other).toHaveAttribute("data-hover-effect", "glow");
    await expect(other.querySelector('[data-layer="border-accent"]')).toBeNull();
    await expect(getComputedStyle(other).backgroundImage).toBe("none");
  },
  render: () => (
    <Menubar aria-label="Workspace" className="w-fit" items={navigationItems} withBackground />
  ),
};

export const NestedWinterNavigation: Story = {
  play: async ({ canvas }) => {
    const appearance = (name: string) => {
      const current = canvas
        .getByRole("navigation", { name })
        .querySelector('[aria-current="page"]');
      if (!current) throw new Error("Missing the current navigation item");
      return getComputedStyle(current);
    };
    const dark = appearance("Dark workspace");
    const light = appearance("Light workspace");
    await expect(dark.getPropertyValue("--menu-tab-accent")).toBe(
      dark.getPropertyValue("--primary"),
    );
    await expect(light.getPropertyValue("--menu-tab-accent")).toBe(
      light.getPropertyValue("--brand-accent"),
    );
  },
  render: () => (
    <ThemeScopeProvider className="grid gap-md p-md" mode="dark" theme="winter">
      <Menubar
        aria-label="Dark workspace"
        className="w-fit"
        items={navigationItems}
        withBackground
      />
      <ThemeScopeProvider className="p-md" mode="light" theme="winter">
        <Menubar
          aria-label="Light workspace"
          className="w-fit"
          items={navigationItems}
          withBackground
        />
      </ThemeScopeProvider>
    </ThemeScopeProvider>
  ),
};

export const Interaction: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const file = canvas.getByRole("menuitem", { name: "File" });
    await userEvent.click(file);
    const menu = await within(document.body).findByRole("menu");
    await userEvent.click(within(menu).getByRole("menuitem", { name: /New tab/ }));
    expect(args.onNewTab).toHaveBeenCalledTimes(1);
  },
};

export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("menuitem", { name: "File" }));
    const menu = await within(document.body).findByRole("menu");
    await waitFor(() => expect(menu).toBeVisible());
    await expect(menu).toHaveClass("shadow-lg");
  },
};

export const Submenu: Story = {
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    await userEvent.click(canvas.getByRole("menuitem", { name: "File" }));
    await userEvent.hover(await body.findByRole("menuitem", { name: "Share" }));
    const item = await body.findByRole("menuitem", { name: "Copy link" });
    const panel = item.closest('[role="menu"]');
    await expect(panel).toHaveClass("shadow-lg");
    await waitFor(() => {
      expect(item).toBeVisible();
      const bounds = panel?.getBoundingClientRect();
      expect(bounds?.left).toBeGreaterThanOrEqual(0);
      expect(bounds?.right).toBeLessThanOrEqual(window.innerWidth);
    });
  },
};

export const AllVariants: Story = {
  render: ({ onNewTab }) => (
    <VariantGallery
      variants={[
        [
          "Commands, shortcuts and submenu",
          <EditorMenubar
            key="commands-shortcuts-and-submenu"
            onNewTab={onNewTab}
            section="actions"
          />,
        ],
        [
          "Radio choices and destructive action",
          <EditorMenubar key="radio-choices-and-destructive-action" section="view" />,
        ],
      ]}
    />
  ),
};
