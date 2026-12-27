import type { ComponentProps, ReactNode } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpRight, Plus } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";

import { AllPropGalleries } from "../../__mocks__/BackgroundOptions.fixtures";
import { figmaDesign } from "../../__mocks__/figma-design";
import { borderEffects } from "../../effects/border";
import { Button } from "./Button";
import type { ButtonOptions } from "./types";

const meta = {
  component: Button,
  parameters: { design: figmaDesign("118:1103"), layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Actions/Button",
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof Button>;

const variants = [
  "primary",
  "secondary",
  "subtle",
  "outline",
  "ghost",
  "neutral",
  "text",
  "link",
  "destructive",
  "unstyled",
] as const;
const sizes = ["xs", "sm", "md", "lg", "xl", "landing"] as const;
const iconSizes = ["icon-xs", "icon-sm", "icon-md", "icon-lg", "icon-xl"] as const;
const appearances = ["classic", "signature", "aurora", "glass", "luminous"] as const;
const effects = ["spotlight", "shimmer", "none"] as const;
const hoverEffects = ["glow", "lift", "sweep", "none"] as const;
const plus = <Plus aria-hidden />;
const arrow = <ArrowUpRight aria-hidden />;

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-md">{children}</div>;
}

function PreviewLink(props: ComponentProps<"a">) {
  return <a {...props} data-preview-link="" />;
}

const groups = {
  appearance: (
    <div className="rounded-lg border bg-linear-to-br from-primary/20 via-card to-accent/20 p-md">
      <Row>
        {appearances.map((appearance) => (
          <Button
            appearance={appearance}
            key={appearance}
            variant={appearance === "glass" || appearance === "luminous" ? "secondary" : "primary"}
          >
            {appearance}
          </Button>
        ))}
      </Row>
    </div>
  ),
  "aria-label": (
    <Row>
      <Button size="icon-lg" tooltip="Add project" variant="neutral">
        {plus}
      </Button>
      <Button href="#project" size="icon-lg" tooltip="Open project" variant="outline">
        {arrow}
      </Button>
    </Row>
  ),
  borderEffect: (
    <div className="grid grid-cols-2 gap-sm sm:grid-cols-3">
      {borderEffects.map((borderEffect) => (
        <div className="grid gap-sm" key={borderEffect}>
          <Button borderEffect={borderEffect} variant="secondary">
            {borderEffect}
          </Button>
          <Button borderEffect={borderEffect} href="#details" variant="outline">
            Open {borderEffect}
          </Button>
        </div>
      ))}
    </div>
  ),
  disabled: (
    <Row>
      <Button disabled>Save changes</Button>
      <Button disabled variant="outline">
        Cancel
      </Button>
    </Row>
  ),
  effect: (
    <Row>
      {effects.map((effect) => (
        <Button effect={effect} key={effect}>
          {effect}
        </Button>
      ))}
    </Row>
  ),
  endIcon: <Button endIcon={arrow}>Open project</Button>,
  hoverEffect: (
    <Row>
      {hoverEffects.map((hoverEffect) => (
        <Button hoverEffect={hoverEffect} key={hoverEffect}>
          {hoverEffect}
        </Button>
      ))}
    </Row>
  ),
  href: (
    <Button
      appearance="aurora"
      borderEffect="reflective"
      effect="spotlight"
      hoverEffect="sweep"
      href="#preview"
    >
      Open preview
    </Button>
  ),
  linkAs: (
    <Button endIcon={arrow} href="#project" linkAs={PreviewLink} variant="outline">
      View project
    </Button>
  ),
  loading: (
    <Row>
      <Button loading startIcon={plus}>
        Add project
      </Button>
      <Button loading variant="secondary">
        Save changes
      </Button>
      <Button loading size="icon-lg" tooltip="Add project" variant="outline">
        {plus}
      </Button>
    </Row>
  ),
  loadingLabel: (
    <Row>
      <Button loading loadingLabel="Saving changes" variant="outline">
        Save changes
      </Button>
      <span className="text-sm text-muted-foreground">Announced as “Saving changes”</span>
    </Row>
  ),
  size: (
    <div className="grid gap-md">
      <Row>
        {sizes.map((size) => (
          <Button key={size} size={size}>
            {size}
          </Button>
        ))}
      </Row>
      <Row>
        {iconSizes.map((size) => (
          <div className="grid justify-items-center gap-xs" key={size}>
            <Button size={size} tooltip={`Add project (${size})`} variant="outline">
              {plus}
            </Button>
            <span className="font-mono text-xs text-muted-foreground">{size}</span>
          </div>
        ))}
      </Row>
    </div>
  ),
  startIcon: <Button startIcon={plus}>Create project</Button>,
  tooltip: (
    <Row>
      <Button size="icon-md" tooltip="Add project" variant="outline">
        {plus}
      </Button>
      <Button href="#preview" tooltip="Preview your changes" variant="secondary">
        Preview
      </Button>
    </Row>
  ),
  variant: (
    <Row>
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
    </Row>
  ),
} satisfies Record<
  keyof ButtonOptions | "disabled" | "loading" | "loadingLabel" | "href" | "linkAs",
  ReactNode
>;

export const AllProps: Story = {
  globals: { motion: "reduced" },
  render: () => (
    <div className="[&_section>[data-slot=button]]:justify-self-start">
      <AllPropGalleries component="Button" groups={groups} />
    </div>
  ),
};

export const Variant: Story = { render: () => groups.variant };
export const Size: Story = { render: () => groups.size };
export const Appearance: Story = { render: () => groups.appearance };
export const Effect: Story = {
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "spotlight" });
    await userEvent.hover(button);
    await expect(button.querySelector('[data-slot="button-spotlight"]')).toBeInTheDocument();
    await userEvent.tab();
    await expect(button).toHaveFocus();
  },
  render: () => groups.effect,
};
export const HoverEffect: Story = {
  play: async ({ canvas, userEvent }) => {
    const sweep = canvas.getByRole("button", { name: "sweep" });
    const after = getComputedStyle(sweep, "::after");
    const reduced = after.getPropertyValue("--motion-scale").trim() === "0";
    await expect(after.transitionDuration).toBe(reduced ? "0s" : "0.4s");
    await expect(
      getComputedStyle(canvas.getByRole("button", { name: "lift" })).transitionDuration.split(
        ", ",
      )[0],
    ).toBe(reduced ? "0s" : "0.2s");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "glow" })).toHaveFocus();
  },
  render: () => groups.hoverEffect,
};
export const BorderEffect: Story = {
  play: async ({ canvas }) => {
    const beam = canvas.getByRole("button", { name: "beam" });
    await expect(getComputedStyle(beam, "::before").paddingTop).toBe("1px");
    await expect(canvas.getByRole("link", { name: "Open reflective" })).toHaveAttribute(
      "data-border-effect",
      "reflective",
    );
  },
  render: () => groups.borderEffect,
};
export const StartIcon: Story = {
  args: { children: "Create project", onClick: fn(), startIcon: plus },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Create project" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
export const EndIcon: Story = { render: () => groups.endIcon };
export const AriaLabel: Story = {
  args: {
    "aria-label": "Add project",
    children: plus,
    onClick: fn(),
    size: "icon-lg",
    variant: "neutral",
  },
  name: "aria-label",
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole("button", { name: "Add project" });
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineStyle).toBe("solid");
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledOnce();
    await userEvent.hover(button);
    const style = getComputedStyle(button);
    await expect(style.borderWidth).toBe("0px");
    await expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(style.boxShadow).not.toMatch(/[1-9]\d*px/);
  },
};
export const Tooltip: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Add project" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(await body.findByRole("tooltip")).toHaveTextContent("Add project");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("tooltip")).toBeNull());
    await userEvent.hover(canvas.getByRole("link"));
    await expect(await body.findByRole("tooltip")).toHaveTextContent("Preview your changes");
  },
  render: () => groups.tooltip,
};
export const Disabled: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Save changes" })).toBeDisabled();
  },
  render: () => groups.disabled,
};
export const Loading: Story = {
  play: async ({ canvas }) => {
    for (const button of canvas.getAllByRole("button")) {
      await expect(button).toBeDisabled();
      await expect(button).toHaveAttribute("aria-busy", "true");
      const track = within(button).getByRole("status");
      const segment = track.firstElementChild;
      if (!segment) throw new Error("Missing progress segment");
      await expect(track.offsetWidth).toBeGreaterThan(track.offsetHeight);
      await expect(track.offsetWidth).toBeLessThan(button.offsetWidth);
      if (
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        getComputedStyle(segment).getPropertyValue("--motion-loading").trim() !== "0"
      ) {
        await expect(segment.getAnimations().length).toBeGreaterThan(0);
      }
    }
  },
  render: () => groups.loading,
};
export const LoadingLabel: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Saving changes" })).toBeDisabled();
  },
  render: () => groups.loadingLabel,
};
export const Href: Story = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Open preview" });
    await expect(link).toHaveAttribute("href", "#preview");
    await expect(link).toHaveAttribute("data-effect", "spotlight");
    await expect(link).toHaveAttribute("data-hover-effect", "sweep");
    await expect(link).toHaveAttribute("data-border-effect", "reflective");
  },
  render: () => groups.href,
};
export const LinkAs: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link")).toHaveAttribute("data-preview-link");
  },
  render: () => groups.linkAs,
};
