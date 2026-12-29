import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil } from "lucide-react";
import { expect, waitFor, within } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { Button } from "../../actions/button";
import { CatalogItemCard, type CatalogItemCardProps } from "./CatalogCard";

const coast = (
  <svg aria-hidden className="size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 320 160">
    <rect className="fill-orange-100" height="160" width="320" />
    <circle className="fill-orange-400" cx="230" cy="68" r="31" />
    <path className="fill-teal-600" d="M0 94 52 63 103 83 145 68 180 89 255 93 320 55V160H0Z" />
    <path className="fill-teal-900" d="M0 65 68 79 120 103H0ZM320 71 280 87 240 103H320Z" />
    <path className="fill-cyan-800" d="M0 102H320V160H0Z" />
    <path
      className="stroke-orange-200"
      d="M208 109H252M197 115H237M225 121H262M211 127H241M230 134H249"
      strokeWidth="2"
    />
    <path className="fill-slate-950" d="M0 103Q85 118 140 160H0ZM320 93Q290 122 210 160H320Z" />
  </svg>
);

const preview = (
  <div aria-hidden className="relative h-40 overflow-hidden rounded-lg">
    {coast}
    <span className="absolute inset-s-4 top-4 font-serif text-3xl tracking-tight text-teal-950">
      Solana
    </span>
  </div>
);
const pagePreview = (
  <div aria-hidden className="grid h-40 grid-cols-2 overflow-hidden rounded-lg bg-orange-50">
    <div className="grid content-center gap-sm px-md text-teal-950">
      <span className="text-xs font-medium tracking-widest uppercase">Day one</span>
      <span className="font-serif text-2xl leading-none">Along the coast</span>
    </div>
    {coast}
  </div>
);
const appPreview = (
  <div aria-hidden className="flex h-40 flex-col gap-sm rounded-lg border bg-card p-md">
    <div className="flex items-center justify-between text-xs font-medium">
      Weekly visits<span className="text-primary">+24%</span>
    </div>
    <strong className="text-2xl tracking-tight">2,814</strong>
    <div className="flex flex-1 items-end gap-sm">
      {[29, 48, 38, 61, 73, 55, 96].map((height) => (
        <span
          className="flex-1 rounded-t-sm bg-primary/40 last:bg-primary"
          key={height}
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
  </div>
);
const templateTitle = "Coastal retreat";

const meta = {
  args: {
    kind: "template",
    media: preview,
    metadata: "3 pages · Gallery included",
    primaryAction: { href: "#use", label: "Use template" },
    secondaryAction: { href: "#preview", label: "View preview" },
    summary: "Showcase your rooms, local guides and booking details.",
    title: templateTitle,
  },
  component: CatalogItemCard,
  decorators: [
    (Story, { id }) => (
      <div className={id.endsWith("--all-variants") ? "w-full" : "w-full max-w-96"}>
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Cards/Catalog Card",
} satisfies Meta<typeof CatalogItemCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Template: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const use = canvas.getByRole("link", { name: "Use template" });
    const previewLink = canvas.getByRole("link", { name: "View preview" });
    await expect(use).toHaveFocus();
    await expect(use).toHaveAttribute("data-variant", "outline");
    await userEvent.tab();
    await expect(previewLink).toHaveFocus();
    await expect(previewLink).toHaveAttribute("data-variant", "ghost");
    await expect(previewLink.offsetHeight).toBe(use.offsetHeight);
  },
};
export const Page: Story = {
  args: {
    kind: "page",
    media: pagePreview,
    metadata: "Article · 4 sections",
    primaryAction: { href: "#add", label: "Add page" },
    summary: "Pair travel notes with landscape photography in a split layout.",
    title: "Travel journal",
  },
};
export const App: Story = {
  args: {
    kind: "app",
    media: appPreview,
    metadata: "Dashboard · Weekly reports",
    primaryAction: { href: "#add", label: "Add app" },
    summary: "See which pages attract readers and track weekly visits.",
    title: "Visitor analytics",
  },
};
export const Content: Story = {
  args: {
    kind: "content",
    media: <div className="h-40">{coast}</div>,
    metadata: "Draft · 5 min read",
    primaryAction: { href: "#edit", icon: <Pencil />, label: "Edit" },
    secondaryAction: { href: "#preview", label: "Preview" },
    summary: "A guide to quiet beaches and fishing villages along the coast.",
    title: "The southern coast",
  },
};
export const Selected: Story = {
  args: { state: "selected" },
  play: async ({ canvas }) => {
    const surface = canvas.getByRole("article");
    const content = surface.querySelector("[data-slot=card-content]");
    if (!content) throw new Error("Missing embedded content");
    await expect(getComputedStyle(content).display).toBe("contents");
    await expect(content.querySelector("[data-slot=card-content-media]")).toBeVisible();
    await expect(surface).toHaveAttribute("data-border-effect", "gradient");
    await expect(getComputedStyle(surface, "::before").paddingTop).toBe("1px");
    await expect(getComputedStyle(surface, "::before").backgroundImage).toContain(
      "linear-gradient",
    );
    await expect(getComputedStyle(surface).boxShadow).not.toBe("none");
  },
};
export const Unavailable: Story = { args: { state: "unavailable" } };

export const MotionDisabled: Story = {
  args: { primaryAction: undefined },
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const preview = canvas.getByRole("link", { name: "View preview" });
    await expect(preview).toHaveFocus();
    const icon = preview.querySelector("span[aria-hidden]");
    const scope = preview.closest("[data-transition]");
    if (!icon || !scope) throw new Error("Missing catalog action icon or motion scope");
    const canLift = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    await waitFor(() =>
      expect(getComputedStyle(icon).translate).toBe(canLift ? "0px -2px" : "none"),
    );
    scope.setAttribute("data-transition", "none");
    await waitFor(() =>
      expect(["none", "0px", "0px 0px"]).toContain(getComputedStyle(icon).translate),
    );
  },
  render: (args) => (
    <div data-transition="base">
      <CatalogItemCard {...args} />
    </div>
  ),
};

export const HoverMedia: Story = {
  args: { hoverMedia: pagePreview },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const alternate = canvasElement.querySelector("[data-slot=card-content-hover-media]");
    if (!alternate) throw new Error("Missing alternate preview");
    await userEvent.tab();
    await expect(canvas.getByRole("link", { name: "Use template" })).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(alternate).opacity).toBe("1"));
    await userEvent.tab();
    const body = within(canvasElement.ownerDocument.body);
    await expect(await body.findByRole("tooltip")).toHaveTextContent("View preview");
    await userEvent.keyboard("{Escape}");
    await userEvent.tab();
    await waitFor(() => expect(getComputedStyle(alternate).opacity).toBe("0"));
  },
};

export const MediaZoom: Story = {
  args: { zoomMedia: true },
  render: (args) => (
    <div className="max-w-96">
      <CatalogItemCard {...args} />
    </div>
  ),
};

function CatalogSelection(args: CatalogItemCardProps) {
  const [selected, setSelected] = useState(false);
  return (
    <div className="grid max-w-96 gap-s">
      <CatalogItemCard
        {...args}
        state={selected ? "selected" : "default"}
        statusLabel={selected ? "Selected" : "Ready"}
      />
      <Button onClick={() => setSelected(!selected)} variant="outline">
        {selected ? "Clear selection" : "Select for demo"}
      </Button>
    </div>
  );
}

export const SelectionPlayground: Story = {
  play: async ({ canvas, userEvent }) => {
    const card = canvas.getByRole("article");
    const width = getComputedStyle(card).borderTopWidth;
    await userEvent.click(canvas.getByRole("button", { name: "Select for demo" }));
    await expect(canvas.getByText("Selected")).toBeVisible();
    await expect(getComputedStyle(card).borderTopWidth).toBe(width);
    await userEvent.click(canvas.getByRole("button", { name: "Clear selection" }));
    await expect(card).not.toHaveAttribute("data-border-effect");
  },
  render: (args) => <CatalogSelection {...args} />,
};

export const AllVariants: Story = {
  play: async ({ canvas }) => {
    for (const card of canvas.getAllByRole("article")) {
      await expect(getComputedStyle(card).boxShadow).toContain("2px 4px");
      const content = card.querySelector('[data-slot="card-content"]');
      if (!content) throw new Error("Missing embedded catalog card content");
      await expect(getComputedStyle(content).boxShadow).toBe("none");
    }
  },
  render: (args) => (
    <VariantGallery
      variants={[
        ["Template", <CatalogItemCard key="Template" {...args} kind="template" />],
        ["Page", <CatalogItemCard key="Page" {...args} {...Page.args} />],
        ["App", <CatalogItemCard key="App" {...args} {...App.args} />],
        ["Content", <CatalogItemCard key="Content" {...args} {...Content.args} />],
        ["Selected", <CatalogItemCard key="Selected" {...args} state="selected" />],
        ["Unavailable", <CatalogItemCard key="Unavailable" {...args} state="unavailable" />],
        [
          "Without preview",
          <CatalogItemCard key="Without preview" {...args} {...Content.args} media={undefined} />,
        ],
        ["Hover media", <CatalogItemCard key="Hover media" {...args} {...HoverMedia.args} />],
        ["Preview zoom", <CatalogItemCard key="Preview zoom" {...args} zoomMedia />],
        ["Interactive selection", <CatalogSelection key="Interactive selection" {...args} />],
      ]}
    />
  ),
};
