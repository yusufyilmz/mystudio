import { type ReactNode, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import {
  AllPropGalleries,
  backgroundControls,
  backgroundGalleries,
  choices,
} from "../../__mocks__/BackgroundOptions.fixtures";
import { figmaDesign } from "../../__mocks__/figma-design";
import { GlassBackdrop } from "../../__mocks__/GlassBackdrop";
import { VariantGallery } from "../../__mocks__/VariantGallery";
import { Button } from "../../actions/button";
import { Card } from "./Card";
import type { CardOptions, CardProps } from "./types";

const projectTitle = "Atlas field guide";
const project = {
  children: "Explore quiet streets and rooftop gardens mapped by local residents.",
  description: "A walking guide to the city.",
  title: projectTitle,
};

const meta = {
  args: project,
  argTypes: backgroundControls,
  component: Card,
  parameters: { design: figmaDesign("117:474"), layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Cards/Card",
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const surface = getComputedStyle(canvas.getByRole("article"));
    await expect(surface.boxShadow).toContain("0px 2px 4px 0px");
  },
};

const types = [
  "default",
  "elevated",
  "glass",
  "liquid-glass",
  "gradient",
  "subtle",
  "ghost",
  "outline",
] as const;
const layouts = ["stack", "plain", "custom"] as const;

function card(props: CardProps) {
  return <Card {...project} {...props} />;
}

function toggle(render: (enabled: boolean) => ReactNode) {
  return (
    <VariantGallery
      variants={[
        ["false", render(false)],
        ["true", render(true)],
      ]}
    />
  );
}

function ForegroundDemo() {
  const [burst, setBurst] = useState(0);
  return (
    <div className="grid gap-md sm:grid-cols-2">
      <Card
        asChild
        className="min-h-44 justify-end"
        foreground={{ pointerCircle: true }}
        interaction="lift"
      >
        <a href="#atlas">Explore the Atlas field guide</a>
      </Card>
      <Card
        allowOverflow
        composition="studio-glass"
        foreground={{ celebration: { burst } }}
        title="Reading list"
      >
        <Button onClick={() => setBurst((value) => value + 1)}>Finish a chapter</Button>
        <p className="mt-sm" role="status">
          Chapters finished: {burst}
        </p>
      </Card>
    </div>
  );
}

const groups = {
  allowOverflow: toggle((allowOverflow) => (
    <div className="p-md">
      <Card allowOverflow={allowOverflow} pattern="dots" title={projectTitle}>
        <span className="absolute -inset-e-3 -top-3 rounded-full bg-primary px-sm py-xs text-primary-foreground">
          New
        </span>
        {project.children}
      </Card>
    </div>
  )),
  appearance: choices(["default", "header", "muted", "subtle", "none"], (appearance) =>
    card({ appearance }),
  ),
  asChild: (
    <VariantGallery
      variants={[
        ["Article", card({})],
        [
          "Link",
          <Card
            asChild
            className="min-h-40 justify-end"
            fill="primary"
            gradient="ocean"
            image="topo"
            interaction="lift"
            key="link"
            overlay="subtle"
          >
            <a href="#work">Ocean routes</a>
          </Card>,
        ],
      ]}
    />
  ),
  children: (
    <VariantGallery
      variants={[
        ["Text", card({})],
        [
          "Content",
          card({
            children: (
              <ul className="list-inside list-disc">
                <li>Interview notes</li>
                <li>Map sketches</li>
              </ul>
            ),
          }),
        ],
      ]}
    />
  ),
  description: (
    <VariantGallery
      variants={[
        ["Text", card({})],
        ["Formatted", card({ description: <em>Updated after fieldwork</em> })],
        ["Omitted", card({ description: undefined })],
      ]}
    />
  ),
  foreground: <ForegroundDemo />,
  fullWidth: toggle((fullWidth) => (
    <div className="flex border border-dashed p-sm">
      <Card fullWidth={fullWidth} title="Atlas" />
    </div>
  )),
  interaction: (
    <VariantGallery
      variants={[
        ["static", card({})],
        [
          "lift",
          <Card asChild interaction="lift" key="lift">
            <a href="#project">
              <h3 className="font-semibold">Explore the project</h3>
              <p className="text-sm">{project.children}</p>
            </a>
          </Card>,
        ],
      ]}
    />
  ),
  layout: (
    <VariantGallery
      variants={types.flatMap((type) =>
        layouts.map(
          (layout) =>
            [
              `${type} · ${layout}`,
              layout === "custom" ? (
                <Card key={layout} layout={layout} type={type}>
                  <div className="border-b p-md font-semibold">{projectTitle}</div>
                  <div className="p-md text-sm">{project.children}</div>
                </Card>
              ) : (
                card({ layout, type })
              ),
            ] as const,
        ),
      )}
    />
  ),
  loading: toggle((loading) => card({ loading })),
  loadingHeading: (
    <Card
      loading
      loadingHeading={
        <div role="status">
          <h3>Loading projects</h3>
        </div>
      }
    />
  ),
  loadingLabel: <Card loading loadingLabel="Loading project" />,
  showBody: toggle((showBody) => card({ showBody })),
  showDescription: toggle((showDescription) => card({ showDescription })),
  title: (
    <VariantGallery
      variants={[
        ["Short", card({ title: "Atlas" })],
        ["Wrapping", card({ title: "A field guide to the quiet corners of the city" })],
        ["Omitted", card({ title: undefined })],
      ]}
    />
  ),
  type: choices(types, (type) => card({ type })),
  ...backgroundGalleries((props, label) => (
    <Card {...project} {...props} aria-label={label} className="min-h-36">
      {props.hoverEffect ? (
        <a className="underline" href={`#${label}`}>
          Open project
        </a>
      ) : (
        project.children
      )}
    </Card>
  )),
} satisfies Record<keyof CardOptions, ReactNode> & Record<string, ReactNode>;

export const AllProps: Story = {
  render: () => <AllPropGalleries component="Card" groups={groups} />,
};

export const AllVariants: Story = {
  render: () => (
    <AllPropGalleries
      component="Card"
      groups={groups}
      variants={[
        "type",
        "appearance",
        "borderAccent",
        "pattern",
        "hoverEffect",
        "motion",
        "layout",
        "interaction",
        "surface",
        "lighting",
        "borderEffect",
        "effect",
        "gradient",
        "composition",
      ]}
    />
  ),
};

export const Glass: Story = {
  args: {
    children: "A walking tour of the city’s rooftop gardens and hidden courtyards.",
    className: "w-full max-w-xs",
    description: undefined,
    title: "City after dusk",
    type: "glass",
  },
  play: async ({ canvas }) => {
    const card = canvas.getByRole("article");
    await expect(card).toHaveClass("card-glass");
    await expect(card.querySelector("filter")).toBeNull();
    await expect(getComputedStyle(card).backdropFilter).toContain("blur(");
  },
  render: (args) => (
    <GlassBackdrop>
      <Card {...args} />
    </GlassBackdrop>
  ),
};

export const LiquidGlass: Story = {
  args: { ...Glass.args, type: "liquid-glass" },
  play: async ({ canvas }) => {
    const card = canvas.getByRole("article");
    const style = getComputedStyle(card);
    await expect(card).toHaveClass("liquid-glass");
    await expect(card.querySelector("filter")).not.toBeNull();
    await expect(style.backdropFilter).toContain("saturate(1.6)");
    if (style.backdropFilter.includes("url(")) {
      const map = card.querySelector("feImage");
      await expect(map).toHaveAttribute("width", String(card.offsetWidth));
      await expect(map).toHaveAttribute("height", String(card.offsetHeight));
    }
    const defaultShadow = style.boxShadow;
    await expect(defaultShadow).toContain("inset");
    card.classList.replace("shadow-lg", "shadow-none");
    try {
      const shadowless = getComputedStyle(card).boxShadow;
      await expect(shadowless).not.toBe(defaultShadow);
      await expect(shadowless).toContain("inset");
    } finally {
      card.classList.replace("shadow-none", "shadow-lg");
    }
    await expect(canvas.getByRole("heading", { name: "City after dusk" })).toBeVisible();
  },
  render: Glass.render,
};

export const Type: Story = {
  play: async ({ canvas }) => {
    const card = canvas.getAllByRole("article").find((item) => item.dataset.type === "glass");
    if (!card) throw new Error("Missing glass card");
    const surface = getComputedStyle(card);
    await expect(card).toHaveAttribute("data-material", "glass");
    await expect(surface.backdropFilter).toBe("blur(24px)");
    await expect(surface.borderWidth).toBe("1px 0px 0px");
    await expect(surface.backgroundImage.match(/linear-gradient/g)).toHaveLength(2);
    await expect(surface.boxShadow).not.toBe("none");
  },
  render: () => groups.type,
};

export const Appearance: Story = { render: () => groups.appearance };
export const Foreground: Story = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: "Explore the Atlas field guide" });
    const card = canvas.getByRole("article");
    const ring = link.querySelector('[data-slot="mouse-circle"]');
    const paper = card.querySelector("canvas");
    if (!ring || !paper) throw new Error("Missing card foreground");
    await expect(getComputedStyle(ring).position).toBe("absolute");
    await expect(getComputedStyle(paper).pointerEvents).toBe("none");
    await expect(paper.getBoundingClientRect().width).toBeCloseTo(card.clientWidth, 0);
    const finish = canvas.getByRole("button", { name: "Finish a chapter" });
    await userEvent.click(finish);
    await userEvent.click(finish);
    await expect(canvas.getByRole("status")).toHaveTextContent("Chapters finished: 2");
  },
  render: () => groups.foreground,
};
export const Layout: Story = {
  play: async ({ canvas }) => {
    const cards = canvas.getAllByRole("article");
    await expect(cards).toHaveLength(types.length * layouts.length);
    for (const item of cards) {
      const style = getComputedStyle(item);
      const { layout, type } = item.dataset;
      await expect(style.borderWidth).toBe(type === "ghost" ? "0px" : "1px 0px 0px");
      if (type === "gradient") {
        await expect(style.backgroundImage).toContain("linear-gradient");
        await expect(style.getPropertyValue("--card-gradient-start")).toContain("35%");
      }
      if (layout === "custom") {
        await expect(style.padding).toBe("0px");
      } else {
        await expect(style.paddingLeft).toBe("16px");
        await expect(style.paddingTop).toBe(layout === "plain" ? "12px" : "16px");
        await expect(style.gap).toBe(layout === "plain" ? "8px" : "16px");
      }
    }
  },
  render: () => groups.layout,
};
export const FullWidth: Story = { render: () => groups.fullWidth };
export const AllowOverflow: Story = { render: () => groups.allowOverflow };
export const Title: Story = { render: () => groups.title };
export const Description: Story = { render: () => groups.description };
export const Children: Story = { render: () => groups.children };
export const ShowDescription: Story = { render: () => groups.showDescription };
export const Loading: Story = {
  args: { loading: true, loadingLabel: "Loading project" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("article")).toHaveAttribute("aria-busy", "true");
    await expect(canvas.getByRole("status")).toHaveTextContent("Loading project");
    await expect(canvas.queryByText(projectTitle)).toBeNull();
  },
};

function LoadingDemo() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="grid gap-md">
      <Button className="justify-self-start" onClick={() => setLoading(!loading)}>
        {loading ? "Show projects" : "Reload projects"}
      </Button>
      <div className="grid items-start gap-md md:grid-cols-2">
        <Card {...project} aria-label="Project overview" loading={loading} />
        <Card
          asChild
          className="min-h-32 justify-end"
          effect="aurora"
          interaction="lift"
          loading={loading}
          type="liquid-glass"
        >
          <a href="#atlas">Explore the Atlas field guide</a>
        </Card>
      </div>
    </div>
  );
}

export const LoadingTransition: Story = {
  play: async ({ canvas, userEvent }) => {
    const card = canvas.getByRole("article", { name: "Project overview" });
    const height = card.getBoundingClientRect().height;
    await expect(canvas.queryByRole("link")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Show projects" }));
    await expect(canvas.getByRole("heading", { name: projectTitle })).toBeVisible();
    await expect(canvas.getByRole("link")).toHaveAttribute("href", "#atlas");
    await expect(canvas.queryByRole("status")).toBeNull();
    await expect(card.getBoundingClientRect().height).toBeCloseTo(height, 0);
    await userEvent.click(canvas.getByRole("button", { name: "Reload projects" }));
    await expect(canvas.queryByRole("link")).toBeNull();
    await expect(canvas.getAllByRole("status")).toHaveLength(2);
  },
  render: () => <LoadingDemo />,
};

export const ShowBody: Story = { render: () => groups.showBody };
export const AsChild: Story = {
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole("link", { name: "Ocean routes" });
    await expect(link).toHaveAttribute("data-slot", "card");
    const gradient = link.querySelector('[data-layer="gradient"]');
    if (!gradient) throw new Error("Missing ocean gradient");
    await expect(getComputedStyle(gradient).backgroundImage).toContain("linear-gradient");
    await expect(link.querySelector('[data-background-image="topo"]')).toBeInTheDocument();
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
  render: () => groups.asChild,
};

export const Interaction: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const link = canvas.getByRole("link", { name: /Explore the project/ });
    await expect(link).toHaveFocus();
    await expect(link).toHaveAttribute("data-hover", "lift");
    await Promise.all(link.getAnimations().map((animation) => animation.finished));
    await expect(getComputedStyle(link).boxShadow).toContain("0px 5px 10px 0px");
  },
  render: () => groups.interaction,
};

export const HoverEffect: Story = {
  play: async ({ canvas, userEvent }) => {
    const [plain, glow] = canvas.getAllByRole("article");
    if (!plain || !glow) throw new Error("Missing hover examples");
    await expect(getComputedStyle(plain).boxShadow).toContain("0px 2px 4px 0px");
    const border = getComputedStyle(glow).borderColor;
    await userEvent.tab();
    await userEvent.tab();
    await expect(glow.querySelector("a")).toHaveFocus();
    await Promise.all(glow.getAnimations().map((animation) => animation.finished));
    await expect(getComputedStyle(glow).borderColor).toBe(border);
    const style = getComputedStyle(glow);
    if (
      style.getPropertyValue("--motion-decor").trim() !== "0" &&
      style.getPropertyValue("--shadow-level").trim() !== "0"
    ) {
      await expect(style.filter).toContain("16px");
      await expect(style.filter).toMatch(/(?:\/ |, )0\.2\)/);
    }
    await userEvent.tab({ shift: true });
  },
  render: () => groups.hoverEffect,
};

export const Motion: Story = {
  play: async ({ canvas }) => {
    for (const card of canvas.getAllByRole("article")) {
      const style = getComputedStyle(card);
      if (card.dataset.motion === "float" || card.dataset.motion === "pulse") {
        const paused = style.getPropertyValue("--motion-decor").trim() === "0";
        await expect(style.animationDuration).toBe(paused ? "0s" : "2s");
      }
    }
  },
  render: () => groups.motion,
};

export const Fill: Story = { render: () => groups.fill };

export const Surface: Story = {
  play: async ({ canvas }) => {
    const metallic = canvas.getByRole("article", { name: "metallic" });
    await expect(getComputedStyle(metallic).backgroundImage).toContain("linear-gradient");
    const floating = canvas.getByRole("article", { name: "floating" });
    await expect(getComputedStyle(floating).backdropFilter).toContain("blur(");
  },
  render: () => groups.surface,
};

export const Gradient: Story = { render: () => groups.gradient };
export const Image: Story = { render: () => groups.image };
export const Effect: Story = {
  play: async ({ canvasElement }) => {
    const fold = canvasElement.querySelector('[data-background-effect="folded-light"]');
    if (!fold) throw new Error("Missing folded light");
    // The second plane used to start below the bottom of short cards.
    const plane = getComputedStyle(fold, "::before").backgroundPositionY.split(",")[1];
    await expect(Number.parseFloat(plane ?? "")).toBeLessThan(fold.clientHeight);
  },
  render: () => groups.effect,
};
export const Lighting: Story = { render: () => groups.lighting };
export const Pattern: Story = { render: () => groups.pattern };
export const Dots: Story = { render: () => groups.dots };
export const Grid: Story = { render: () => groups.grid };
export const Lines: Story = { render: () => groups.lines };
export const Mask: Story = { render: () => groups.mask };
export const Blur: Story = { render: () => groups.blur };
export const Overlay: Story = { render: () => groups.overlay };
export const Animation: Story = { render: () => groups.animation };

export const BorderAccent: Story = { render: () => groups.borderAccent };
export const BorderEffect: Story = {
  play: async ({ canvas }) => {
    const beam = canvas.getByRole("article", { name: "beam" });
    await expect(getComputedStyle(beam, "::before").content).toBe('""');
  },
  render: () => groups.borderEffect,
};

export const Composition: Story = {
  parameters: { design: figmaDesign("3936:99778") },
  play: async ({ canvas }) => {
    const iridescent = canvas.getByRole("article", { name: "iridescent-accent" });
    const rim = getComputedStyle(iridescent, "::before");
    await expect(rim.backgroundImage).toMatch(/34%.*55%/);
    await expect(rim.maskComposite).toContain("exclude");
  },
  render: () => groups.composition,
};
