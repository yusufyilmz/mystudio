import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { Archive, Copy, Trash2 } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { Button } from "../../actions/button";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { MenuItem } from "../menu-item";
import {
  FloatingPanel,
  FloatingPanelClose,
  FloatingPanelGroup,
  FloatingPanelRadioGroup,
  FloatingPanelSeparator,
  FloatingPanelSub,
  FloatingPanelSubContent,
} from "./FloatingPanel";

const documentActions = (
  <FloatingPanelGroup>
    <MenuItem icon={<Copy aria-hidden />} shortcut="⌘D">
      Duplicate
    </MenuItem>
    <MenuItem icon={<Archive aria-hidden />}>Archive</MenuItem>
    <FloatingPanelSeparator />
    <MenuItem disabled icon={<Trash2 aria-hidden />} state="destructive">
      Delete
    </MenuItem>
  </FloatingPanelGroup>
);

const preview = "Designer and maintainer of the component library.";
const menuArgs = {
  children: documentActions,
  label: "Document",
  mode: "menu",
  trigger: (
    <Button size="icon-lg" tooltip="Document actions" variant="neutral">
      <span aria-hidden>…</span>
    </Button>
  ),
} as const;

const meta = {
  args: {
    mode: "popover",
    trigger: <Button variant="outline">View options</Button>,
  },
  component: FloatingPanel,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  title: "UI/Overlays/Floating Panel",
} satisfies Meta<typeof FloatingPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: {
    children: (
      <Button size="sm" variant="ghost">
        Compact
      </Button>
    ),
    defaultOpen: true,
    description: "Choose how content appears in your workspace.",
    mode: "popover",
    title: "Reading view",
  },
  play: async () => {
    const panel = await within(document.body).findByRole("dialog", { name: "Reading view" });
    await expect(getComputedStyle(panel).boxShadow).toContain("0px 5px 10px");
  },
} satisfies Story;

export const Variants: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <VariantGallery
      variants={[
        ["Menu", <FloatingPanel key="menu" {...menuArgs} />],
        ["Context menu", <DocumentContextMenu key="context" />],
        [
          "Hover or focus",
          <FloatingPanel
            key="hover"
            mode="hover"
            trigger={<Button variant="outline">Mina Chen</Button>}
          >
            {preview}
          </FloatingPanel>,
        ],
        [
          "Popover",
          <FloatingPanel
            key="popover"
            mode="popover"
            title="Reading view"
            trigger={<Button variant="outline">View options</Button>}
          >
            <FloatingPanelClose asChild>
              <Button size="sm" variant="ghost">
                Close
              </Button>
            </FloatingPanelClose>
          </FloatingPanel>,
        ],
      ]}
    />
  ),
};

export const Sides: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div className="grid grid-cols-2 place-items-center gap-lg p-xl">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <FloatingPanel
          defaultOpen
          description="Choose how content appears."
          key={side}
          mode="popover"
          side={side}
          title={side}
          trigger={<Button variant="outline">{side}</Button>}
        />
      ))}
    </div>
  ),
};

export const PopoverInteraction: Story = {
  args: {
    "aria-label": "Reading preferences",
    children: (
      <Button size="sm" variant="ghost">
        Compact
      </Button>
    ),
    collisionPadding: 12,
    description: "Choose how content appears in your workspace.",
    mode: "popover",
    title: undefined,
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "View options" }));
    const panel = await within(document.body).findByRole("dialog", { name: "Reading preferences" });
    await waitFor(() => expect(panel).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
  },
};

export const PopoverOpen: Story = {
  args: { ...Default.args, defaultOpen: false },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "View options" }));
    await waitFor(async () =>
      expect(await within(document.body).findByText("Reading view")).toBeVisible(),
    );
  },
};

const appearanceCases = [
  { alpha: 0, gap: "8px", padding: "12px", shadow: "none", spacing: "compact" },
  { alpha: 0.12, gap: "12px", padding: "16px", shadow: "soft", spacing: "comfortable" },
  { alpha: 0.24, gap: "16px", padding: "20px", shadow: "medium", spacing: "spacious" },
  { alpha: 0.36, gap: "12px", padding: "16px", shadow: "strong", spacing: "comfortable" },
] as const;

export const Appearance: Story = {
  play: async ({ canvas, userEvent }) => {
    const portal = within(document.body);
    for (const { shadow, spacing, padding, gap, alpha } of appearanceCases) {
      await userEvent.click(canvas.getByRole("button", { name: `${spacing}, ${shadow} shadow` }));
      const panel = await portal.findByRole("dialog", { name: "Reading view" });
      const style = getComputedStyle(panel);
      await expect(style.padding).toBe(padding);
      await expect(style.gap).toBe(gap);
      const dark =
        panel.closest('[data-mode="dark"], [data-mode="light"]')?.getAttribute("data-mode") ===
        "dark";
      const opacity = dark ? Math.min(1, (alpha * 0.5) / 0.12) : alpha;
      const elevation = style.boxShadow.match(/color\(srgb ([^)]*)\) 0px 5px 10px 0px/);
      await expect(elevation).not.toBeNull();
      await expect(Number(elevation?.[1]?.split(" / ")[1] ?? 1)).toBeCloseTo(opacity);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(portal.queryByRole("dialog")).toBeNull());
    }

    await userEvent.click(canvas.getByRole("button", { name: "Override inline spacing" }));
    const panel = await portal.findByRole("dialog", { name: "Reading view" });
    const style = getComputedStyle(panel);
    await expect(style.padding).toBe("20px 0px");
    await expect(style.gap).toBe("16px 0px");
    await expect(style.boxShadow).not.toContain("0px 5px 10px");
  },
  render: () => (
    <div className="flex flex-wrap gap-md">
      {appearanceCases.map(({ shadow, spacing }) => (
        <ThemeScopeProvider appearance={{ shadow, spacing }} key={shadow}>
          <FloatingPanel
            description="Choose how content appears."
            mode="popover"
            title="Reading view"
            trigger={<Button variant="outline">{`${spacing}, ${shadow} shadow`}</Button>}
          />
        </ThemeScopeProvider>
      ))}
      <ThemeScopeProvider appearance={{ spacing: "spacious" }}>
        <FloatingPanel
          className="gap-x-0 px-0 shadow-none"
          description="Choose how content appears."
          mode="popover"
          title="Reading view"
          trigger={<Button variant="outline">Override inline spacing</Button>}
        />
      </ThemeScopeProvider>
    </div>
  ),
};

export const PopoverVariants: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <VariantGallery
      variants={(
        [
          ["Top", "top", "center"],
          ["Right", "right", "center"],
          ["Bottom", "bottom", "center"],
          ["Left", "left", "center"],
          ["Start aligned", "bottom", "start"],
          ["End aligned", "bottom", "end"],
        ] as const
      ).map(([label, side, align]) => [
        label,
        <FloatingPanel
          align={align}
          description="Choose how content appears."
          key={label}
          mode="popover"
          side={side}
          title="Reading view"
          trigger={<Button variant="outline">{`View options · ${label}`}</Button>}
        >
          <Button size="sm" variant="ghost">
            Compact
          </Button>
        </FloatingPanel>,
      ])}
    />
  ),
};

export const Menu: Story = { args: { ...menuArgs, defaultOpen: true } };

export const MenuInteraction: Story = {
  args: menuArgs,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Document actions" });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const MenuOpen: Story = {
  args: menuArgs,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Document actions" }));
    await waitFor(async () => expect(await within(document.body).findByRole("menu")).toBeVisible());
  },
};

export const MenuVariants: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <VariantGallery
      variants={(
        [
          ["Standard", "standard", "start"],
          ["Rounded", "rounded", "start"],
          ["Center aligned", "standard", "center"],
          ["End aligned", "standard", "end"],
        ] as const
      ).map(([label, itemPresentation, align]) => [
        label,
        <FloatingPanel
          align={align}
          itemPresentation={itemPresentation}
          key={label}
          label="Document"
          mode="menu"
          trigger={<Button variant="outline">{`Document actions · ${label}`}</Button>}
        >
          {documentActions}
        </FloatingPanel>,
      ])}
    />
  ),
};

export const Hover: Story = {
  args: {
    children: preview,
    closeDelay: 0,
    mode: "hover",
    openDelay: 0,
    trigger: <Button variant="outline">Mina Chen</Button>,
  },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Mina Chen" });
    await userEvent.hover(trigger);
    const card = await within(document.body).findByText(preview);
    await waitFor(() => expect(card).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(document.body).queryByText(preview)).toBeNull());
  },
};

export const HoverOpen: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-lg">
      <FloatingPanel
        defaultOpen
        mode="hover"
        side="top"
        trigger={<Button variant="outline">Top</Button>}
      >
        {preview}
      </FloatingPanel>
      <FloatingPanel
        defaultOpen
        mode="hover"
        side="bottom"
        trigger={<Button variant="outline">Bottom</Button>}
      >
        {preview}
      </FloatingPanel>
      <FloatingPanel
        defaultOpen
        mode="hover"
        side="top"
        trigger={<Button variant="outline">Wide</Button>}
        width="wide"
      >
        {preview}
      </FloatingPanel>
    </div>
  ),
};

export const HoverVariants: Story = {
  render: () => (
    <VariantGallery
      variants={(
        [
          ["Top", "top", "default"],
          ["Bottom", "bottom", "default"],
          ["Left", "left", "default"],
          ["Right", "right", "default"],
          ["Wide", "bottom", "wide"],
        ] as const
      ).map(([label, side, width]) => [
        label,
        <FloatingPanel
          closeDelay={0}
          key={label}
          mode="hover"
          openDelay={0}
          side={side}
          trigger={<Button variant="outline">{`Mina Chen · ${label}`}</Button>}
          width={width}
        >
          {preview}
        </FloatingPanel>,
      ])}
    />
  ),
};

function DocumentContextMenu({
  onRename,
  section = "all",
}: {
  onRename?: () => void;
  section?: "all" | "actions" | "view";
}) {
  const [grid, setGrid] = useState(true);
  const [density, setDensity] = useState("compact");
  return (
    <FloatingPanel
      mode="context"
      trigger={
        <button
          className="flex min-h-14 w-full max-w-96 flex-col justify-center gap-xs rounded-lg border border-border bg-muted px-md text-sm"
          type="button"
        >
          <span className="font-medium text-foreground">
            {section === "view" ? "View settings" : "Document canvas"}
          </span>
          <span className="text-muted-foreground text-xs">Right-click to open the menu</span>
        </button>
      }
    >
      {section !== "view" && (
        <>
          <MenuItem onSelect={onRename} shortcut="⌘R">
            Rename
          </MenuItem>
          <FloatingPanelSub>
            <MenuItem kind="submenu">Move to</MenuItem>
            <FloatingPanelSubContent>
              <MenuItem>Personal</MenuItem>
              <MenuItem>Shared projects</MenuItem>
            </FloatingPanelSubContent>
          </FloatingPanelSub>
          <MenuItem disabled>Duplicate</MenuItem>
        </>
      )}
      {section === "all" && <FloatingPanelSeparator />}
      {section !== "actions" && (
        <>
          <MenuItem checked={grid} kind="checkbox" onCheckedChange={setGrid}>
            Show grid
          </MenuItem>
          <FloatingPanelRadioGroup onValueChange={setDensity} value={density}>
            <MenuItem kind="radio" value="compact">
              Compact view
            </MenuItem>
            <MenuItem kind="radio" value="comfortable">
              Comfortable view
            </MenuItem>
          </FloatingPanelRadioGroup>
        </>
      )}
      {section !== "view" && (
        <>
          <FloatingPanelSeparator />
          <MenuItem state="destructive">Delete</MenuItem>
        </>
      )}
    </FloatingPanel>
  );
}

const rename = fn();
export const Context: Story = {
  render: () => <DocumentContextMenu onRename={rename} />,
};

export const ContextInteraction: Story = {
  ...Context,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseRight]", target: canvas.getByText("Document canvas") });
    const menu = await within(document.body).findByRole("menu");
    await waitFor(() => expect(menu).toBeVisible());
    await userEvent.click(within(menu).getByRole("menuitem", { name: /Rename/ }));
    await expect(rename).toHaveBeenCalledTimes(1);
  },
};

export const ContextOpen: Story = {
  ...Context,
  play: async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: "[MouseRight]", target: canvas.getByText("Document canvas") });
    await waitFor(async () => expect(await within(document.body).findByRole("menu")).toBeVisible());
  },
};

export const ContextVariants: Story = {
  render: () => (
    <VariantGallery
      variants={[
        [
          "Commands, shortcut and submenu",
          <DocumentContextMenu
            key="commands-shortcut-and-submenu"
            onRename={rename}
            section="actions"
          />,
        ],
        [
          "Checkbox and radio items",
          <DocumentContextMenu key="checkbox-and-radio-items" section="view" />,
        ],
      ]}
    />
  ),
};
