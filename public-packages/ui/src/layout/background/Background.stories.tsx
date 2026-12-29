import { useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import {
  AllPropGalleries,
  backgroundControls,
  backgroundGalleries,
  choices,
  customBorderAccent,
} from "../../__mocks__/BackgroundOptions.fixtures";
import { figmaDesign } from "../../__mocks__/figma-design";
import { DemoSections, demoSectionIds, ScrollDemo } from "../../__mocks__/Scroll.fixtures";
import { Button } from "../../actions/button";
import { backgroundAnimations } from "../../effects/background";
import { effectNames } from "../../effects/presets";
import { Background } from "./Background";
import type { ForegroundOptions } from "./types";

const radii = ["none", "sm", "md", "lg", "xl", "2xl", "full"] as const;
const shadows = ["none", "xs", "sm", "md", "lg"] as const;
const frame =
  "grid min-h-[var(--background-preview-height,16rem)] min-w-0 place-items-center border border-border/75 p-lg";

const meta = {
  args: {
    children: <p className="relative">Foreground content</p>,
    className: "grid h-72 w-full max-w-xl place-items-center",
  },
  argTypes: {
    ...backgroundControls,
    radius: { control: "select", options: [...radii] },
    shadow: { control: "select", options: [...shadows] },
  },
  component: Background,
  parameters: { design: figmaDesign("740:8082"), layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Layout/Background",
} satisfies Meta<typeof Background>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};

const backgrounds = backgroundGalleries((props, label) => (
  <Background
    aria-label={label}
    className={frame}
    radius={props.composition || props.borderEffect || props.surface ? "xl" : undefined}
    {...props}
  >
    <p
      className="relative min-w-0 text-center text-2xl font-semibold capitalize wrap-break-word"
      data-preview-title={props.mask === "cursor-spotlight" ? undefined : label}
    >
      {props.mask === "cursor-spotlight" ? "Move the pointer" : label}
    </p>
  </Background>
));

function ForegroundDemo() {
  const [burst, setBurst] = useState(0);
  return (
    <Background
      aria-label="Celebration preview"
      className="grid h-64 max-w-lg place-content-center justify-items-center gap-md"
      effect="mesh"
      foreground={{ celebration: { burst }, pointerCircle: true }}
    >
      <Button onClick={() => setBurst((value) => value + 1)}>Celebrate</Button>
      <p role="status">{burst ? "Well done!" : "Move the pointer inside the panel."}</p>
    </Background>
  );
}

function ReadingDemo({ foreground }: { foreground: ForegroundOptions }) {
  return (
    <ScrollDemo>
      <Background effect="aurora" foreground={foreground} radius="none">
        <p className="grid h-96 place-items-center">Scroll to read the next chapter</p>
        <p className="grid h-96 place-items-center">End of the chapter</p>
      </Background>
    </ScrollDemo>
  );
}

const groups = {
  ...backgrounds,
  animation: (
    <div className="grid gap-md">
      {backgrounds.animation}
      <h3 className="font-semibold">Motion disabled</h3>
      <div className="max-w-sm" data-animation="none" data-testid="motion-off">
        <Background
          animation="float"
          className={frame}
          effect="aurora"
          image="topo"
          mask="cursor-spotlight"
        />
      </div>
    </div>
  ),
  effect: (
    <div className="grid gap-md">
      {backgrounds.effect}
      <h3 className="font-semibold">Aurora over different fills</h3>
      {choices(["transparent", "default", "card", "muted"], (fill) => (
        <Background className={frame} effect="aurora" fill={fill} />
      ))}
      <h3 className="font-semibold">Transitions disabled</h3>
      <div data-animation="full" data-transition="none">
        {choices(["aurora", "mesh", "orbs", "spotlight"], (effect) => (
          <Background className={frame} effect={effect} />
        ))}
      </div>
    </div>
  ),
  foreground: <ForegroundDemo />,
  radius: choices(radii, (radius) => (
    <Background className={frame} fill="card" radius={radius} shadow="md" />
  )),
  scrollButton: (
    <ScrollDemo>
      <Background
        effect="aurora"
        foreground={{ scrollButton: demoSectionIds, scrollToTop: true }}
        radius="none"
      >
        <DemoSections />
      </Background>
    </ScrollDemo>
  ),
  scrollProgress: <ReadingDemo foreground={{ scrollProgress: true }} />,
  scrollToTop: <ReadingDemo foreground={{ scrollToTop: true }} />,
  scrollVariant: (
    <ScrollDemo>
      <Background
        className="grid h-96 place-content-center gap-md p-lg"
        effect="aurora"
        scrollVariant={["staggered", "sweep", "parallax"]}
      >
        <h2 className="text-2xl font-semibold">Field notes</h2>
        <p>A journal of experiments with light, colour and type.</p>
      </Background>
      {(["reveal", "sweep", "staggered", "parallax"] as const).map((scrollVariant) => (
        <Background
          className="grid h-96 place-content-center gap-md p-lg"
          effect="mesh"
          key={scrollVariant}
          scrollVariant={scrollVariant}
        >
          <h3 className="text-xl font-semibold">{scrollVariant}</h3>
          <p>Scroll to compare the next entrance.</p>
        </Background>
      ))}
    </ScrollDemo>
  ),
  shadow: choices(shadows, (shadow) => (
    <Background className={frame} fill="card" shadow={shadow} />
  )),
};

// Keep the existing story IDs and capture every group once across the two snapshots.
type BackgroundGroup = keyof typeof groups;
const effectsAndMotion: BackgroundGroup[] = [
  "effect",
  "composition",
  "animation",
  "motion",
  "hoverEffect",
  "foreground",
  "scrollVariant",
  "scrollProgress",
  "scrollButton",
  "scrollToTop",
];
const layersAndSurfaces = (Object.keys(groups) as BackgroundGroup[]).filter(
  (group) => !effectsAndMotion.includes(group),
);

// Chromatic measures the whole page, including Storybook's padding.
const checkGallerySize: Story["play"] = async ({ canvasElement }) => {
  const page = canvasElement.ownerDocument;
  await page.fonts.ready;
  const { scrollHeight, scrollWidth } = page.documentElement;
  await expect(
    scrollHeight * scrollWidth,
    `Gallery size ${scrollWidth} x ${scrollHeight}`,
  ).toBeLessThanOrEqual(25_000_000);
};

export const AllProps: Story = {
  name: "Layers and surfaces",
  play: checkGallerySize,
  render: () => (
    <AllPropGalleries component="Background" groups={groups} variants={layersAndSurfaces} />
  ),
};

export const AllVariants: Story = {
  name: "Effects and motion",
  play: checkGallerySize,
  render: () => (
    <AllPropGalleries component="Background" groups={groups} variants={effectsAndMotion} />
  ),
};

export const Motion: Story = { render: () => groups.motion };

export const HoverEffect: Story = {
  play: async ({ canvas, userEvent }) => {
    const target = canvas.getByLabelText("spotlight");
    await userEvent.hover(target);
    await expect(target.style.getPropertyValue("--spot-x")).toMatch(/px$/);
  },
  render: () => groups.hoverEffect,
};

export const Fill: Story = { render: () => groups.fill };
export const Surface: Story = { render: () => groups.surface };
export const Gradient: Story = { render: () => groups.gradient };
export const Image: Story = { render: () => groups.image };

export const Effect: Story = {
  play: async ({ canvasElement }) => {
    const effect = canvasElement.querySelector('[data-background-effect="home-orbit"]');
    if (!effect) throw new Error("Missing home orbit");
    await expect(getComputedStyle(effect, "::before").backgroundImage).toContain("radial-gradient");
    await expect(effect.querySelector(".hero-orbit")).toBeNull();
    const orbit = canvasElement.querySelector('[data-background-effect="orbit"]');
    if (!orbit) throw new Error("Missing orbit");
    await expect(orbit.querySelectorAll(".border")).toHaveLength(3);
    await expect(orbit.querySelectorAll(".size-3")).toHaveLength(3);
    const rings = orbit.firstElementChild?.getBoundingClientRect();
    await expect(rings?.width).toBeGreaterThan(0);
    await expect(rings?.width).toEqual(rings?.height);
    const beam = canvasElement.querySelector('[data-background-effect="orbit-beam"]');
    if (!beam) throw new Error("Missing orbit beam");
    await expect(beam.querySelectorAll(".border")).toHaveLength(3);
    await expect(beam.querySelectorAll(".size-3")).toHaveLength(2);
    const layers = canvasElement.querySelectorAll(
      '[data-transition="none"] [data-background-effect]',
    );
    await expect(layers).toHaveLength(4);
    for (const layer of layers) {
      const style = getComputedStyle(layer, "::before");
      await expect(style.animationDuration).toBe("0s");
      await expect(style.backgroundImage).toContain("radial-gradient");
    }
  },
  render: () => groups.effect,
};

export const Lighting: Story = { render: () => groups.lighting };
export const Pattern: Story = { render: () => groups.pattern };

export const Dots: Story = {
  play: async ({ canvasElement }) => {
    const layers = canvasElement.querySelectorAll('[data-layer="dots"]');
    await expect(
      Array.from(layers, (layer) => getComputedStyle(layer).opacity).slice(0, 2),
    ).toEqual(["0.2", "0.13"]);
  },
  render: () => groups.dots,
};

export const Grid: Story = {
  play: async ({ canvasElement }) => {
    const layers = canvasElement.querySelectorAll('[data-layer="grid"]');
    const styles = Array.from(layers, (layer) => getComputedStyle(layer));
    await expect(styles.slice(0, 2).map((style) => style.opacity)).toEqual(["0.14", "0.07"]);
    await expect(styles[0]?.backgroundSize).toContain("36px 24px");
    await expect(styles[1]?.backgroundSize).toContain("72px 72px");
  },
  render: () => groups.grid,
};

export const Lines: Story = {
  play: async ({ canvasElement }) => {
    const layers = canvasElement.querySelectorAll('[data-layer="lines"]');
    await expect(
      Array.from(layers, (layer) => getComputedStyle(layer).opacity).slice(0, 2),
    ).toEqual(["0.14", "0.049"]);
  },
  render: () => groups.lines,
};

export const Mask: Story = { render: () => groups.mask };

export const CursorMaskPermission: Story = {
  play: async ({ canvas, userEvent }) => {
    const disabled = canvas.getByLabelText("Fixed cursor mask");
    const enabled = canvas.getByLabelText("Following cursor mask");
    const disabledMask = disabled.querySelector<HTMLElement>('[data-mask="cursor-spotlight"]');
    const enabledMask = enabled.querySelector<HTMLElement>('[data-mask="cursor-spotlight"]');
    if (!disabledMask || !enabledMask) throw new Error("Missing cursor mask layer");

    const followsMouse = window.matchMedia(
      "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
    ).matches;
    const move = (target: HTMLElement, pointerType: "mouse" | "touch") => {
      const { left, top } = target.getBoundingClientRect();
      target.dispatchEvent(
        new PointerEvent("pointermove", { clientX: left, clientY: top, pointerType }),
      );
    };
    const x = (mask: HTMLElement) => mask.style.getPropertyValue("--background-mask-x");
    const pointerPermission = (mask: HTMLElement) =>
      getComputedStyle(mask).getPropertyValue("--effect-allow-pointer-effects").trim();

    await expect(pointerPermission(disabledMask)).toBe("0");
    move(disabled, "mouse");
    await expect(x(disabledMask)).toBe("50%");

    await expect(pointerPermission(enabledMask)).toBe(followsMouse ? "1" : "0");
    move(enabled, "mouse");
    await expect(x(enabledMask)).toBe(followsMouse ? "0%" : "50%");
    move(enabled, "touch");
    await expect(x(enabledMask)).toBe("50%");

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Continue" })).toHaveFocus();
    await expect(x(disabledMask)).toBe("50%");
  },
  render: () => (
    <div className="grid gap-md sm:grid-cols-2">
      <div data-effect-allow-pointer-effects="0">
        <Background
          aria-label="Fixed cursor mask"
          className={frame}
          data-effect-allow-pointer-effects="1"
          mask="cursor-spotlight"
        >
          <Button>Continue</Button>
        </Background>
      </div>
      <Background
        aria-label="Following cursor mask"
        className={frame}
        data-effect-allow-pointer-effects="1"
        mask="cursor-spotlight"
      >
        Move the pointer
      </Background>
    </div>
  ),
};

export const Blur: Story = {
  play: async ({ canvasElement }) => {
    const layers = canvasElement.querySelectorAll('[data-layer="blur"]');
    await expect(Array.from(layers, (layer) => getComputedStyle(layer).backdropFilter)).toEqual(
      [8, 12, 16, 24, 40, 64].map((radius) => `blur(${radius}px)`),
    );
  },
  render: () => groups.blur,
};

export const Overlay: Story = { render: () => groups.overlay };

export const ScopedPattern: Story = {
  play: async ({ canvasElement }) => {
    const [scoped, sibling] = canvasElement.querySelectorAll('[data-layer="pattern"]');
    if (!scoped || !sibling) throw new Error("Missing grid layers");
    // Computed styles may serialize one size or repeat it for both grid layers.
    for (const [grid, size] of [
      [scoped, "32px"],
      [sibling, "20px"],
    ] as const) {
      const sizes = getComputedStyle(grid)
        .backgroundSize.split(",")
        .map((value) => value.trim());
      await expect([...new Set(sizes)]).toEqual([`${size} ${size}`]);
    }
    await expect(getComputedStyle(scoped).opacity).toBe("0.15");
  },
  render: () => (
    <div className="grid gap-md sm:grid-cols-2">
      <div data-effect-pattern-opacity="15%" data-effect-pattern-size="32px">
        <Background className={frame} pattern="grid">
          Scoped grid
        </Background>
      </div>
      <Background className={frame} pattern="grid">
        Inherited grid
      </Background>
    </div>
  ),
};

export const Animation: Story = {
  play: async ({ canvasElement, canvas }) => {
    const layers = canvasElement.querySelectorAll('[data-story-variant] [data-layer="animation"]');
    await expect(layers).toHaveLength(backgroundAnimations.length);
    const spin = canvasElement.querySelector<HTMLElement>(
      '[data-background-animation="spin"] > [data-layer="animation"]',
    );
    if (!spin?.parentElement) throw new Error("Missing spin artwork");
    await expect(spin.offsetHeight).toBe(spin.offsetWidth);
    const expectedWidth = (spin.parentElement.clientWidth * 840) / 720;
    await expect(Math.abs(spin.offsetWidth - expectedWidth)).toBeLessThan(2);
    for (const layer of layers) {
      const style = getComputedStyle(layer);
      const paused = style.getPropertyValue("--motion-decor").trim() === "0";
      await expect(style.animationDuration).toBe(paused ? "0s" : "3s");
      await expect(style.backgroundImage).toContain("radial-gradient");
    }
    const disabled = canvas.getByTestId("motion-off");
    const layer = disabled.querySelector('[data-layer="animation"]');
    if (!layer) throw new Error("Missing artwork");
    await expect(getComputedStyle(layer).animationDuration).toBe("0s");
    for (const artwork of disabled.querySelectorAll(
      "[data-background-image], [data-background-effect]",
    )) {
      await expect(getComputedStyle(artwork, "::before").animationDuration).toBe("0s");
    }
    const mask = disabled.querySelector<HTMLElement>('[data-layer="mask"]');
    const root = mask?.parentElement;
    if (!mask || !root) throw new Error("Missing cursor spotlight");
    const { left, top } = root.getBoundingClientRect();
    root.dispatchEvent(
      new PointerEvent("pointermove", { clientX: left, clientY: top, pointerType: "mouse" }),
    );
    await expect(mask.style.getPropertyValue("--background-mask-x")).toBe("50%");
  },
  render: () => groups.animation,
};

export const BorderAccent: Story = { render: () => groups.borderAccent };
/** Edit the position, size in pixels and CSS gradient together in Controls. */
export const CustomBorderAccent: Story = {
  args: { borderAccent: customBorderAccent, borderEffect: "gradient", fill: "card", radius: "xl" },
  argTypes: { borderAccent: { control: "object", options: undefined } },
};

export const BorderEffect: Story = {
  play: async ({ canvasElement }) => {
    const gradient = canvasElement.querySelector('[data-border-effect="gradient"]');
    if (!gradient) throw new Error("Missing gradient border");
    await expect(getComputedStyle(gradient, "::before").backgroundImage).toContain(" / 0.65)");
    const luminous = canvasElement.querySelector('[data-border-effect="luminous"]');
    if (!luminous) throw new Error("Missing luminous border");
    const edge = getComputedStyle(luminous, "::before");
    await expect(edge.backgroundImage).toContain("conic-gradient");
    await expect(edge.maskComposite).toContain("exclude");
    await expect(getComputedStyle(luminous).boxShadow).toMatch(/[1-9]\d*px/);
  },
  render: () => groups.borderEffect,
};

export const Composition: Story = {
  parameters: { design: figmaDesign("3936:111859") },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("[data-background-effect]")).toHaveLength(
      effectNames.length + 1,
    );
    for (const name of ["editorial", "studio-glass"]) {
      const sample = canvasElement.querySelector(`[aria-label="${name}"]`);
      if (!sample) throw new Error(`Missing ${name}`);
      await expect(getComputedStyle(sample, "::before").backgroundImage).toContain(" / 0.65)");
    }
    const background = canvasElement.querySelector('[aria-label="Custom layers"]');
    await expect(background).toHaveAttribute("data-fill", "card");
    await expect(background?.querySelector('[data-layer="pattern"]')).toBeInTheDocument();
    await expect(background?.querySelector('[data-lighting="ambient"]')).toBeInTheDocument();
  },
  render: () => groups.composition,
};

export const Radius: Story = { render: () => groups.radius };
export const Shadow: Story = { render: () => groups.shadow };

export const ScrollVariant: Story = {
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { name: "Field notes" });
    await expect(title.parentElement).toHaveAttribute("data-reveal", "sweep");
    await expect(title.closest("[data-parallax]")).toBeNull();
    await expect(
      title.closest('[data-slot="background"]')?.querySelector("[data-parallax]"),
    ).toBeInTheDocument();
    const box = canvas.getByTestId("scroll-demo");
    box.scrollTop = box.scrollHeight;
    await waitFor(() =>
      expect(canvas.getByText("sweep").closest("[data-reveal]")).not.toHaveAttribute("data-seen"),
    );
  },
  render: () => groups.scrollVariant,
};

export const Foreground: Story = {
  play: async ({ canvas, userEvent }) => {
    const panel = canvas.getByLabelText("Celebration preview");
    const circle = panel.querySelector('[data-slot="mouse-circle"]');
    const paper = panel.querySelector("canvas");
    if (!circle || !paper) throw new Error("Missing foreground effects");
    await expect(getComputedStyle(circle).position).toBe("absolute");
    await expect(paper.getBoundingClientRect().width).toBe(panel.clientWidth);
    await userEvent.click(canvas.getByRole("button", { name: "Celebrate" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Well done!");
  },
  render: () => groups.foreground,
};

export const ScrollProgress: Story = {
  play: async ({ canvas, canvasElement }) => {
    const box = canvas.getByTestId("scroll-demo");
    box.scrollTop = box.scrollHeight;
    await waitFor(() =>
      expect(
        canvasElement
          .querySelector<HTMLElement>("[data-scroll-progress]")
          ?.style.getPropertyValue("--scroll-progress"),
      ).toBe("1"),
    );
  },
  render: () => groups.scrollProgress,
};

export const ScrollButton: Story = {
  play: async ({ canvas }) => {
    const box = canvas.getByTestId("scroll-demo");
    await expect(
      await canvas.findByRole("button", { name: "Scroll to next section" }),
    ).toBeVisible();
    box.scrollTop = box.scrollHeight;
    await expect(await canvas.findByRole("button", { name: "Scroll to top" })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Scroll to next section" })).toBeNull();
  },
  render: () => groups.scrollButton,
};

export const ScrollToTop: Story = {
  play: async ({ canvas, userEvent }) => {
    const box = canvas.getByTestId("scroll-demo");
    box.scrollTop = box.scrollHeight;
    await userEvent.click(await canvas.findByRole("button", { name: "Scroll to top" }));
    await waitFor(() => expect(box.scrollTop).toBe(0));
  },
  render: () => groups.scrollToTop,
};
