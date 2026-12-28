import type { ComponentProps, ReactNode } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowUpRight, Map as MapIcon, Plus } from "lucide-react";
import { expect, fn, waitFor, within } from "storybook/test";

import { AllPropGalleries } from "../../__mocks__/BackgroundOptions.fixtures";
import { figmaDesign } from "../../__mocks__/figma-design";
import { GlassBackdrop } from "../../__mocks__/GlassBackdrop";
import { borderEffects } from "../../effects/border";
import { Button } from "./Button";
import type { ButtonOptions } from "./types";

const variants = [
  "primary",
  "secondary",
  "outline",
  "glass",
  "ghost",
  "link",
  "destructive",
] as const;

const meta = {
  argTypes: {
    variant: { control: "select", options: variants },
  },
  component: Button,
  parameters: { design: figmaDesign("118:1103"), layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Actions/Button",
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof Button>;

const sizes = ["xs", "sm", "md", "lg", "xl", "landing"] as const;
const iconSizes = ["icon-xs", "icon-sm", "icon-md", "icon-lg", "icon-xl"] as const;
const effects = ["spotlight", "shimmer", "aurora", "none"] as const;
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
  "aria-label": (
    <Row>
      <Button size="icon-lg" tooltip="Add project" variant="ghost">
        {plus}
      </Button>
      <Button href="#project" size="icon-lg" tooltip="Open project">
        {arrow}
      </Button>
    </Row>
  ),
  borderEffect: (
    <div className="grid w-full max-w-xl gap-md">
      {borderEffects.map((borderEffect) => (
        <div className="grid grid-cols-2 gap-sm sm:grid-cols-3" key={borderEffect}>
          <Button borderEffect={borderEffect} variant="secondary">
            {borderEffect}
          </Button>
          <Button borderEffect={borderEffect} href="#details" variant="outline">
            Open {borderEffect}
          </Button>
          <Button borderEffect={borderEffect} className="hidden sm:inline-flex">
            {borderEffect} primary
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
    <Button borderEffect="gradient" effect="spotlight" hoverEffect="sweep" href="#preview">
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
      <Button loading size="icon-lg" tooltip="Add project">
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
            <Button size={size} tooltip={`Add project (${size})`}>
              {plus}
            </Button>
            <span className="text-xs text-muted-foreground">{size}</span>
          </div>
        ))}
      </Row>
    </div>
  ),
  startIcon: <Button startIcon={plus}>Create project</Button>,
  tooltip: (
    <Row>
      <Button size="icon-md" tooltip="Add project">
        {plus}
      </Button>
      <Button href="#preview" tooltip="Preview your changes" variant="secondary">
        Preview
      </Button>
    </Row>
  ),
  unstyled: (
    <Button className="rounded-md px-2 py-1 text-sm hover:bg-muted" unstyled>
      Custom action
    </Button>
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
  render: () => (
    <div className="[&_section>h2]:font-sans! [&_section>[data-slot=button]]:justify-self-start">
      <AllPropGalleries component="Button" groups={groups} />
    </div>
  ),
};

export const Unstyled: Story = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Custom action" });
    await expect(button).not.toHaveAttribute("data-variant");
    await expect(button).not.toHaveClass("motion-press");
  },
  render: () => groups.unstyled,
};

export const Glass: Story = {
  args: { size: "landing", variant: "glass" },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Plan a visit" });
    const link = canvas.getByRole("link", { name: "Explore" });
    for (const control of [button, link]) {
      const style = getComputedStyle(control);
      if (
        CSS.supports("backdrop-filter", 'url("#glass")') &&
        !CSS.supports("-webkit-backdrop-filter", "blur(1px)") &&
        !CSS.supports("-moz-appearance", "none")
      ) {
        const filter = control.querySelector("filter");
        if (!filter) throw new Error("Missing glass filter");
        await expect(style.backdropFilter).toContain(filter.id);
        if (style.getPropertyValue("--effect-glass-blur").trim() === "12px") {
          await expect(style.backdropFilter).toContain("blur(1px)");
        }
      }
      await expect(style.backdropFilter).toContain("saturate(1.6)");
      await expect(style.boxShadow).toContain("inset");
    }
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineStyle).toBe("solid");
    button.blur();
  },
  render: (args) => (
    <GlassBackdrop>
      <Button {...args} className="gap-3 rounded-xl" startIcon={<MapIcon aria-hidden />}>
        Plan a visit
      </Button>
      <Button className="rounded-full px-6" href="#explore" size="landing" variant="glass">
        Explore
      </Button>
    </GlassBackdrop>
  ),
};

export const Variant: Story = {
  play: async ({ canvas, userEvent }) => {
    const buttons = canvas.getAllByRole("button");
    await expect(buttons).toHaveLength(variants.length);
    for (const button of buttons) {
      await expect(getComputedStyle(button).fontWeight).toBe("500");
    }
    const primary = canvas.getByRole("button", { name: "primary" });
    const outline = canvas.getByRole("button", { name: "outline" });
    const secondary = canvas.getByRole("button", { name: "secondary" });
    await expect(primary).toHaveClass("hover:bg-primary-hover");
    await expect(secondary).toHaveClass("hover:bg-secondary-hover");
    await expect(outline).toHaveClass("hover:bg-primary-lighter", "hover:border-primary");
    await expect(getComputedStyle(primary).backgroundImage).toContain("linear-gradient");
    await expect(getComputedStyle(outline).backdropFilter).toContain("blur(");
    const link = canvas.getByRole("button", { name: "link" });
    const ghost = canvas.getByRole("button", { name: "ghost" });
    for (const button of [ghost, link]) {
      await expect(getComputedStyle(button).boxShadow).not.toMatch(/[1-9]\d*px/);
    }
    const style = getComputedStyle(link);
    await expect(style.borderWidth).toBe("0px");
    await expect(style.backgroundImage).toContain("linear-gradient(to right");
    await expect(style.backgroundSize).toBe("100% 2px");
    await expect(style.backgroundPosition).toBe("50% 100%");
    await userEvent.hover(link);
    await expect(getComputedStyle(link).textDecorationLine).toBe("none");
    await userEvent.unhover(link);
    for (const button of buttons) {
      await userEvent.tab();
      await expect(button).toHaveFocus();
      if (button === link) break;
    }
    await expect(getComputedStyle(link).outlineStyle).toBe("solid");
    link.blur();
  },
  render: () => groups.variant,
};
export const Size: Story = {
  play: async ({ canvas }) => {
    const regular = getComputedStyle(canvas.getByRole("button", { name: "md" }));
    const landing = getComputedStyle(canvas.getByRole("button", { name: "landing" }));
    await expect(landing.color).toBe(regular.color);
    await expect(landing.fontSize).toBe(regular.fontSize);
    await expect(landing.fontWeight).toBe(regular.fontWeight);
    await expect(landing.lineHeight).toBe(regular.lineHeight);
    for (const size of iconSizes) {
      const icon = canvas.getByRole("button", { name: `Add project (${size})` });
      await expect(icon).toHaveClass("hover:bg-primary-lighter");
      const style = getComputedStyle(icon);
      await expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
      await expect(style.backgroundImage).toBe("none");
      await expect(style.borderWidth).toBe("0px");
      await expect(style.boxShadow).not.toMatch(/[1-9]\d*px/);
    }
  },
  render: () => groups.size,
};
export const Effect: Story = {
  play: async ({ canvas, userEvent }) => {
    const aurora = canvas
      .getByRole("button", { name: "aurora" })
      .querySelector('[aria-hidden="true"]');
    if (!aurora) throw new Error("Missing Aurora fill");
    await expect(getComputedStyle(aurora).backgroundImage).toContain("radial-gradient");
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
  play: async ({ canvas, userEvent }) => {
    const images = new Set<string>();
    for (const name of borderEffects) {
      if (name === "none") continue;
      const button = canvas.getByRole("button", { name });
      const link = canvas.getByRole("link", { name: `Open ${name}` });
      for (const control of [button, link]) {
        const edge = getComputedStyle(control, "::before");
        await expect(edge.maskComposite).toContain("exclude");
        await expect(edge.backgroundImage).toContain("gradient(");
        await expect(edge.pointerEvents).toBe("none");
      }
      images.add(getComputedStyle(button, "::before").backgroundImage);
    }
    await expect(images.size).toBe(borderEffects.length - 1);
    const shine = canvas.getByRole("button", { name: "shine" });
    const edge = getComputedStyle(shine, "::before");
    if (edge.animationDuration !== "0s") {
      await userEvent.click(shine);
      await expect(shine).toHaveFocus();
      await expect(edge.animationName).toBe("effect-border-shine-again");
      shine.blur();
    }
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
    await expect(link).toHaveAttribute("data-border-effect", "gradient");
  },
  render: () => groups.href,
};
export const LinkAs: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link")).toHaveAttribute("data-preview-link");
  },
  render: () => groups.linkAs,
};
