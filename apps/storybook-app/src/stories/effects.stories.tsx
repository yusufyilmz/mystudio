import "./effects.css";

import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { Background, type BackgroundEffect } from "@mystudio/ui/background";
import { Button } from "@mystudio/ui/button";
import { Card } from "@mystudio/ui/card";
import { HeroBlock } from "@mystudio/ui/hero-block";
import { Marquee } from "@mystudio/ui/marquee";
import { useMotionPreference } from "@mystudio/ui/motion-preference";
import { StatCounter } from "@mystudio/ui/stat-counter";
import {
  type BorderEffect,
  borderEffects,
  effectGroups,
  type EffectIntensity as Intensity,
  effectIntensities as intensities,
} from "@mystudio/ui/theme/appearance";
import { ThemeScopeProvider, useThemeScope } from "@mystudio/ui/theme/providers";

/** Global theme recipes from public-packages/ui/src/styles/tokens/effects/index.css. */
const materials = [
  "glass",
  "frosted",
  "translucent",
  "metallic",
  "iridescent",
  "floating",
] as const;
type MaterialName = (typeof materials)[number] | "none";

const card = "relative isolate grid gap-xs rounded-xl border bg-card p-lg text-card-foreground";
const label = "text-sm font-semibold";
const note = "text-xs text-muted-foreground";
const control =
  "w-fit rounded-md border bg-card px-sm py-s text-sm text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const grid = "fx-grid";

function useResolvedVariables(names: readonly string[]) {
  const ref = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const refresh = () => {
      const style = getComputedStyle(node);
      setValues(
        Object.fromEntries(names.map((name) => [name, style.getPropertyValue(`--${name}`).trim()])),
      );
    };
    refresh();
    // Storybook can switch theme and motion on ancestors without remounting the story.
    const observer = new MutationObserver(refresh);
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      observer.observe(parent, { attributes: true });
    }
    const media = [matchMedia("(prefers-reduced-motion: reduce)"), matchMedia("(pointer: coarse)")];
    for (const query of media) query.addEventListener("change", refresh);
    return () => {
      observer.disconnect();
      for (const query of media) query.removeEventListener("change", refresh);
    };
  }, [names]);
  return { ref, values };
}

// Shared paint and timing defaults are CSS variables, not saved appearance settings.
const recipeGroups = [
  [
    "Patterns & ink",
    [
      "artwork-pattern-size",
      "artwork-pattern-opacity",
      "card-pattern-opacity",
      "artwork-ink-opacity",
    ],
  ],
  [
    "Artwork",
    [
      "artwork-duration",
      "artwork-float-distance",
      "artwork-pulse-opacity",
      "artwork-tint",
      "artwork-tint-soft",
    ],
  ],
  [
    "Surface",
    ["surface-loop-duration", "surface-glow-opacity", "surface-tilt", "surface-perspective"],
  ],
  ["Spotlight", ["spotlight-radius", "spotlight-opacity", "spotlight-falloff"]],
  ["Orbit timing", ["orbit-ring-duration", "orbit-inner-duration", "orbit-outer-duration"]],
  [
    "Orbit paint",
    [
      "orbit-light-opacity",
      "orbit-ring-opacity",
      "orbit-inner-opacity",
      "orbit-outer-opacity",
      "orbit-glow-blur",
      "orbit-inset-blur",
    ],
  ],
  [
    "Marquee",
    [
      "marquee-duration",
      "marquee-fade-size",
      "marquee-control-fill",
      "marquee-control-hover",
      "marquee-control-border",
    ],
  ],
  ["Easing", ["easing-standard", "easing-emphasized", "easing-bouncy"]],
] as const;

const preferenceNames = effectGroups.flatMap(([, names]) => names);
const recipeNames = recipeGroups.flatMap(([, names]) => names);

function VariableTable({ recipes = false }: { recipes?: boolean }) {
  const { ref, values } = useResolvedVariables(recipes ? recipeNames : preferenceNames);
  const groups = recipes ? recipeGroups : effectGroups;
  return (
    <div className="grid min-w-0 grid-cols-1 gap-md" ref={ref}>
      <div className="fx-grid fx-groups">
        {groups.map(([group, names]) => (
          <div className={card} key={group}>
            <p className={label}>{group}</p>
            <dl className="fx-vars text-xs">
              {names.map((name) => (
                <div className="grid gap-xs font-mono" key={name}>
                  <dt>
                    <span>--{name}</span>
                    {!recipes && <span className="block text-muted-foreground">data-{name}</span>}
                  </dt>
                  <dd className="font-semibold" data-token={name}>
                    {values[name] || "—"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}

function Section({
  children,
  description,
  id,
  title,
}: {
  children: ReactNode;
  description: string;
  id: string;
  title: string;
}) {
  return (
    <section aria-labelledby={id} className="grid min-w-0 grid-cols-1 gap-md">
      <header className="grid gap-xs border-b pb-s">
        <h2 className="text-lg font-semibold" id={id}>
          {title}
        </h2>
        <p className="max-w-prose text-sm text-muted-foreground">{description}</p>
      </header>
      {children}
    </section>
  );
}

function Specimen({
  children,
  elevation,
  name,
  detail,
  style,
}: {
  children?: ReactNode;
  elevation?: "ambient" | "directional" | "inset" | "glow";
  name: string;
  detail: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`${card} min-h-28 content-end`} data-elevation={elevation} style={style}>
      {children}
      <p className={label}>{name}</p>
      <p className={note}>{detail}</p>
    </div>
  );
}

function Elevation() {
  return (
    <div className={grid}>
      <Specimen detail="Soft, wide and low." elevation="ambient" name="Ambient" />
      <Specimen detail="Light from the top left." elevation="directional" name="Directional" />
      <Specimen detail="Pressed into the surface." elevation="inset" name="Inset" />
      <Specimen detail="Tinted with the glow colour." elevation="glow" name="Tinted glow" />
    </div>
  );
}

function Materials() {
  return (
    <Background className="p-xl" effect="aurora" radius="xl">
      <div className={grid}>
        {materials.map((material) => (
          <div
            className="relative isolate grid min-h-28 content-end gap-xs rounded-xl p-lg"
            data-material={material}
            key={material}
          >
            <p className={`${label} capitalize`}>{material}</p>
            <p className={note}>Content stays on its own layer.</p>
          </div>
        ))}
      </div>
    </Background>
  );
}

const borderDetails: Record<Exclude<BorderEffect, "none">, string> = {
  beam: "One light travels the edge.",
  gradient: "Two-colour ring.",
  luminous: "A broad highlight rotates around a coloured rim.",
  shine: "Sweeps once, then on hover or focus.",
};

function GradientsAndBorders() {
  return (
    <div className={grid}>
      <Specimen detail="Angle, start, end and opacity." name="Gradient fill">
        <div aria-hidden="true" className="h-16 rounded-lg" data-fill="gradient" />
      </Specimen>
      {borderEffects
        .filter((effect) => effect !== "none")
        .map((effect) => (
          <div
            className={`${card} min-h-28 content-end overflow-hidden`}
            data-border-effect={effect}
            key={effect}
          >
            <p className={`${label} capitalize`}>{effect} border</p>
            <p className={note}>{borderDetails[effect]}</p>
          </div>
        ))}
    </div>
  );
}

const atmospheres: {
  name: string;
  effect: BackgroundEffect;
  pattern?: "grid" | "noise";
  grid?: "regular";
}[] = [
  { effect: "aurora", grid: "regular", name: "Editorial atmosphere" },
  { effect: "spotlight", grid: "regular", name: "Soft grid + spotlight" },
  { effect: "mesh", name: "Grain + mesh", pattern: "noise" },
];

function Backgrounds() {
  const playing = useMotionPreference().decorative;
  return (
    <div className="grid min-w-0 gap-lg">
      <div className={grid}>
        {atmospheres.map(({ name, ...layers }) => (
          <Background className="grid min-h-36 content-end p-lg" key={name} radius="xl" {...layers}>
            <p className={label}>{name}</p>
          </Background>
        ))}
      </div>
      <div className={grid}>
        <Card className="min-h-36" pattern="dots" title="Dot texture" />
        <Card className="min-h-36" pattern="grid" title="Grid texture" />
        <Card
          className="min-h-36"
          hoverEffect={playing ? "spotlight" : "none"}
          title="Hover spotlight"
        >
          Move the pointer across the card.
        </Card>
        <Card
          className="min-h-36"
          hoverEffect={playing ? "glow-and-tilt" : "none"}
          title="Glow and tilt"
        >
          Hover to light the edges and tilt the surface.
        </Card>
      </div>
      <HeroBlock
        className="min-h-0 overflow-hidden rounded-xl border"
        description="The inner ring turns in the opposite direction. Follow the four points on the outer ring."
        headingId="effects-orbit"
        headingLevel="h2"
        layout="hero-orbit"
        title="Orbit rings"
      />
    </div>
  );
}

const masks = [
  ["Fade right", "fade-right"],
  ["Fade bottom", "fade-bottom"],
  ["Feathered", "feathered"],
  ["Clip inset", "clip"],
  ["Diagonal", "diagonal"],
  ["Radial reveal", "radial-reveal"],
] as const;

function Masks() {
  return (
    <div className={grid}>
      {masks.map(([name, mask]) => (
        <div className="grid gap-xs" key={name}>
          <div
            aria-hidden="true"
            className="h-24 rounded-lg"
            data-fill="gradient"
            data-mask={mask}
          />
          <p className={label}>{name}</p>
        </div>
      ))}
    </div>
  );
}

const timings = [
  { duration: "transition-medium", easing: "easing-standard", name: "Quick" },
  { duration: "transition-smooth", easing: "easing-emphasized", name: "Gentle" },
  { duration: "transition-slow", easing: "easing-bouncy", name: "Bouncy" },
] as const;

function MotionFoundations() {
  const [played, setPlayed] = useState(false);
  const { transitions } = useMotionPreference();
  return (
    <div className="grid gap-md">
      <Button
        className="w-fit"
        disabled={!transitions}
        onClick={() => setPlayed(!played)}
        size="sm"
        type="button"
        variant="outline"
      >
        {played ? "Play back" : "Play"}
      </Button>
      <div className={grid} data-played={played}>
        {timings.map(({ duration, easing, name }) => (
          <div className={card} key={name}>
            <div className="fx-track h-6 rounded-full bg-muted p-1">
              <div
                aria-hidden="true"
                className="fx-track-dot size-4 rounded-full bg-primary"
                style={{
                  transitionDuration: `calc(var(--${duration}) * var(--effect-duration-multiplier))`,
                  transitionTimingFunction: `var(--${easing})`,
                }}
              />
            </div>
            <p className={label}>{name} transition</p>
            <p className={note}>
              --{duration} · --{easing}
            </p>
          </div>
        ))}
        <Specimen
          detail="Reduced motion sets the duration multiplier to 0, so moves jump."
          name="Reduced-motion fallback"
        />
      </div>
    </div>
  );
}

function pointerFraction(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  return {
    "--pointer-x": ((event.clientX - box.left) / box.width) * 2 - 1,
    "--pointer-y": ((event.clientY - box.top) / box.height) * 2 - 1,
  } as CSSProperties;
}

function usePointerStyle() {
  const [style, setStyle] = useState<CSSProperties>();
  return {
    onPointerLeave: () => setStyle(undefined),
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") setStyle(pointerFraction(event));
    },
    style,
  };
}

function Interaction() {
  const magnetic = usePointerStyle();
  return (
    <div className={grid}>
      <div className={`${card} min-h-28 place-items-center`}>
        <button className={control} data-pointer="magnetic" type="button" {...magnetic}>
          Magnetic button
        </button>
        <p className={note}>Follows the pointer by the motion translate distance.</p>
      </div>
      <button className={`${card} min-h-28 content-end text-left`} data-hover="lift" type="button">
        <span className={label}>Press, lift and focus</span>
        <span className={note}>Hover lifts, press sinks, focus shows the ring.</span>
      </button>
      <div className={`${card} min-h-28 content-end`} data-border-effect="beam">
        <p className={label}>Border beam</p>
        <p className={note}>One light around the edge.</p>
      </div>
      <div className={`${card} min-h-28 content-end overflow-hidden`} data-border-effect="shine">
        <p className={label}>Shine sweep</p>
        <p className={note}>Hover to sweep again.</p>
      </div>
    </div>
  );
}

const storySteps = ["Collect", "Arrange", "Refine", "Publish", "Share"];

function Scroll() {
  return (
    <section
      aria-label="Scroll demo"
      className="relative h-56 overflow-y-auto rounded-xl border bg-card text-card-foreground"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the scroll panel must be reachable by keyboard.
      tabIndex={0}
    >
      {/* Clip instead of hide, so the header can stick to the scrolling panel. */}
      <Background
        className="overflow-clip"
        effect="aurora"
        foreground={{ scrollProgress: true, scrollToTop: true }}
        radius="none"
        scrollVariant="parallax"
      >
        <p className="sticky top-0 z-10 border-b bg-card px-lg py-s text-sm font-semibold">
          Sticky storytelling · scroll inside this panel
        </p>
        <ol className="m-0 grid list-none gap-lg p-lg">
          {storySteps.map((step, index) => (
            <li key={step}>
              <Background className="grid gap-xs border bg-background p-md" scrollVariant="reveal">
                <span className={label}>
                  {index + 1}. {step}
                </span>
                <span className={note}>Rises into view as you scroll to it.</span>
              </Background>
            </li>
          ))}
        </ol>
      </Background>
    </section>
  );
}

const headline = "Make a space that feels like you.";
const marqueeItems = ["Portfolio", "Restaurant", "Blog", "Shop", "Studio", "Journal"];

function TextAndNumber() {
  const [run, setRun] = useState(0);
  const { decorative } = useMotionPreference();

  return (
    <div className="grid gap-md">
      <Button
        className="w-fit"
        disabled={!decorative}
        onClick={() => setRun(run + 1)}
        size="sm"
        type="button"
        variant="outline"
      >
        Replay text
      </Button>
      <div className={grid}>
        <div className={card} key={`words-${run}`}>
          <p className="text-xl font-semibold">
            {headline.split(" ").map((word, index) => (
              <span
                data-text-effect="word-in"
                // biome-ignore lint/suspicious/noArrayIndexKey: the words are fixed.
                key={index}
                style={{ "--stagger-index": index } as CSSProperties}
              >
                {word}&nbsp;
              </span>
            ))}
          </p>
          <p className={note}>Word reveal, staggered by the motion stagger.</p>
        </div>
        <div className={card}>
          <p className="text-3xl font-semibold tabular-nums">
            <StatCounter key={run} value={1250} />
          </p>
          <p className={note}>Count-up from 0 to 1,250.</p>
        </div>
        <div className={card}>
          <p className="text-2xl font-semibold" data-text-effect="gradient">
            Gradient text
          </p>
          <p className={note}>The gradient pans; reduced motion holds it still.</p>
        </div>
      </div>
    </div>
  );
}

function LayoutTransitions() {
  const [page, setPage] = useState<"overview" | "detail">("overview");
  const [wide, setWide] = useState(false);
  const tilt = usePointerStyle();
  return (
    <div className={grid}>
      <div className={card}>
        <button
          className={control}
          onClick={() => setPage(page === "overview" ? "detail" : "overview")}
          type="button"
        >
          Show {page === "overview" ? "detail" : "overview"}
        </button>
        <div className="fx-stack min-h-16">
          <p
            className="text-sm"
            data-transition-effect="crossfade"
            style={{ opacity: page === "overview" ? 1 : 0 }}
          >
            Overview page
          </p>
          <p
            className="text-sm"
            data-transition-effect="crossfade"
            style={{ opacity: page === "detail" ? 1 : 0 }}
          >
            Detail page
          </p>
        </div>
        <p className={label}>Page crossfade</p>
        <p className={note}>Uses the smooth transition duration and motion multiplier.</p>
      </div>
      <div className={card}>
        <button className={control} onClick={() => setWide(!wide)} type="button">
          {wide ? "Shrink" : "Grow"}
        </button>
        <div
          aria-hidden="true"
          className="h-12"
          data-fill="gradient"
          data-transition-effect="morph"
          style={{
            borderRadius: wide ? "var(--radius-lg)" : "var(--radius-full, 9999px)",
            width: wide ? "100%" : "3rem",
          }}
        />
        <p className={label}>Shared layout and morph</p>
        <p className={note}>One element changes size and shape.</p>
      </div>
      <div className={card} data-tilt-stage="" {...tilt}>
        <div
          className="grid h-20 place-items-center rounded-lg"
          data-fill="gradient"
          data-pointer="tilt"
          style={tilt.style}
        >
          <span className="rounded-md bg-card px-sm py-xs text-xs font-semibold">Tilt me</span>
        </div>
        <p className={label}>3D perspective</p>
        <p className={note}>Perspective and tilt come from the theme.</p>
      </div>
    </div>
  );
}

const presets: {
  name: string;
  effect: BackgroundEffect;
  lighting?: "ambient" | "directional" | "edge" | "accent";
  material: MaterialName;
  border: BorderEffect;
}[] = [
  {
    border: "gradient",
    effect: "aurora",
    lighting: "ambient",
    material: "translucent",
    name: "Editorial",
  },
  {
    border: "gradient",
    effect: "mesh",
    lighting: "directional",
    material: "glass",
    name: "Studio glass",
  },
  {
    border: "beam",
    effect: "spotlight",
    lighting: "edge",
    material: "frosted",
    name: "Premium beam",
  },
  {
    border: "none",
    effect: "orbs",
    lighting: "accent",
    material: "none",
    name: "Ambient spotlight",
  },
  { border: "gradient", effect: "mesh", material: "iridescent", name: "Iridescent accent" },
];

function Composition() {
  return (
    <div className={grid}>
      {presets.map(({ border, effect, lighting, material, name }) => (
        <Background
          className="grid min-h-40 content-end p-lg"
          effect={effect}
          key={name}
          radius="xl"
        >
          <div
            className="relative isolate grid gap-xs overflow-hidden rounded-xl p-md"
            data-border-effect={border === "none" ? undefined : border}
            data-lighting={lighting === "edge" ? lighting : undefined}
            data-material={material === "none" ? undefined : material}
          >
            {lighting && lighting !== "edge" ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
                data-lighting={lighting}
              />
            ) : null}
            <p className={label}>{name}</p>
            <p className={note}>
              {effect} · {lighting ?? "no"} light · {material} · {border}
            </p>
          </div>
        </Background>
      ))}
    </div>
  );
}

const sections = [
  [
    "elevation",
    "01 Elevation & shadows",
    "Ambient, directional, inset and tinted glow.",
    Elevation,
  ],
  [
    "materials",
    "02 Surfaces & materials",
    "Glass, frosted, translucent, metallic, iridescent and floating.",
    Materials,
  ],
  [
    "borders",
    "03 Gradients & borders",
    "Gradient fill and the four shared border effects.",
    GradientsAndBorders,
  ],
  [
    "backgrounds",
    "04 Backgrounds & patterns",
    "Compare background layers, card textures, hover treatments and orbit rings.",
    Backgrounds,
  ],
  [
    "masks",
    "05 Masks & reveals",
    "Alpha masks sized, placed and feathered by the mask variables.",
    Masks,
  ],
  [
    "motion",
    "06 Motion foundations",
    "Quick, gentle and bouncy CSS transitions. Spring parameters are listed in the variables table.",
    MotionFoundations,
  ],
  [
    "interaction",
    "07 Interaction",
    "Magnetic hover, press, lift, focus, beam and shine.",
    Interaction,
  ],
  [
    "scroll",
    "08 Scroll",
    "Reveal and parallax with scrollVariant, plus progress and back to top.",
    Scroll,
  ],
  [
    "text",
    "09 Text & number",
    "Replay the word reveal and count-up, or watch the gradient move.",
    TextAndNumber,
  ],
  [
    "layout",
    "10 Layout & page transitions",
    "Crossfade, shared layout, morph and 3D perspective.",
    LayoutTransitions,
  ],
  [
    "composition",
    "11 Effect composition",
    "Lighting plus the five presets: background, light, material and border.",
    Composition,
  ],
] as const;

const stillAppearance = {
  animation: "none",
  "effect-allow-continuous": "0",
  "effect-allow-motion": "0",
  transition: "none",
} as const;

function EffectsShowcase({ initialIntensity = "balanced" }: { initialIntensity?: Intensity }) {
  const [intensity, setIntensity] = useState<Intensity>(initialIntensity);
  const [paused, setPaused] = useState(false);
  const { decorative, transitions } = useMotionPreference();
  const inherited: Record<string, unknown> = useThemeScope();
  const restricted =
    !decorative ||
    !transitions ||
    inherited["data-effect-allow-motion"] === "0" ||
    inherited["data-effect-allow-continuous"] === "0" ||
    inherited["data-effect-duration-multiplier"] === "0";
  const unavailable = restricted || intensity === "none";
  const playing = !paused && !unavailable;

  return (
    <ThemeScopeProvider appearance={playing ? undefined : stillAppearance}>
      <main
        className="grid min-w-0 grid-cols-1 gap-lg"
        data-effect-allow-continuous={playing ? "1" : "0"}
        data-effect-intensity={intensity}
      >
        <header className="grid gap-xs">
          <h1 className="text-2xl font-semibold">Effects &amp; Motion</h1>
          <p className="max-w-prose text-sm text-muted-foreground">
            Compare intensities and inspect the live values below. The playback control applies to
            every demo on this page.
          </p>
        </header>
        <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-sm border-b bg-background py-sm">
          <fieldset className="flex flex-wrap items-center gap-s">
            <legend className="sr-only">Effect intensity</legend>
            {intensities.map((level) => (
              <label
                className={`${control} cursor-pointer capitalize fx-choice has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring`}
                key={level}
              >
                <input
                  checked={intensity === level}
                  className="sr-only"
                  name="effect-intensity"
                  onChange={() => setIntensity(level)}
                  type="radio"
                  value={level}
                />
                {level}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap items-center gap-sm">
            {unavailable && (
              <span className={note} role="status">
                {restricted
                  ? "Motion disabled by system or preview settings"
                  : "Choose an intensity to enable motion"}
              </span>
            )}
            <Button
              disabled={unavailable}
              onClick={() => setPaused((value) => !value)}
              size="sm"
              type="button"
            >
              {playing ? "Pause animations" : "Play animations"}
            </Button>
          </div>
        </div>
        <div className="fx-demos grid min-w-0 grid-cols-1 gap-2xl" data-playing={playing}>
          <Marquee label="Sample site types" variant="tinted">
            {marqueeItems.map((item) => (
              <span className="whitespace-nowrap text-sm font-semibold" key={item}>
                {item}
              </span>
            ))}
          </Marquee>
          {sections.map(([id, title, description, Content]) => (
            <Section description={description} id={id} key={id} title={title}>
              <Content />
            </Section>
          ))}
        </div>
        <Section
          description="Live values for the selected intensity, read from the page."
          id="variables"
          title="Effect variables & motion preferences"
        >
          <VariableTable />
        </Section>
        <Section
          description="Shared CSS defaults for artwork, surfaces and motion. These values remain available when playback is paused."
          id="recipes"
          title="Effect recipe tokens"
        >
          <VariableTable recipes />
        </Section>
      </main>
    </ThemeScopeProvider>
  );
}

const meta = {
  component: EffectsShowcase,
  parameters: { layout: "padded" },
  title: "Storybook/Effects",
} satisfies Meta<typeof EffectsShowcase>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Keep this demo on its initial settings. Playback exercises the controls separately. */
export const Default: Story = {
  play: async ({ canvas }) => {
    const recipes = canvas.getByRole("region", { name: "Effect recipe tokens" });
    await waitFor(() => {
      const resolved = Array.from(recipes.querySelectorAll("dd")).filter(
        (cell) => cell.textContent.trim() && cell.textContent !== "—",
      );
      expect(resolved).toHaveLength(recipeNames.length);
    });
    await expect(canvas.getByText("--effect-motion-stagger")).toBeVisible();
    await expect(canvas.getByText("--card-pattern-opacity")).toBeVisible();
    await expect(canvas.getByText("--orbit-outer-duration")).toBeVisible();
    await expect(canvas.getByText("--easing-bouncy")).toBeVisible();
  },
};

export const Playback: Story = {
  play: async ({ canvas, userEvent }) => {
    const main = canvas.getByRole("main");
    const pause = canvas.queryByRole("button", { name: "Pause animations" });
    if (!pause) {
      await expect(canvas.getByRole("button", { name: "Play animations" })).toBeDisabled();
      await expect(main).toHaveAttribute("data-effect-allow-continuous", "0");
      return;
    }
    const marquee = canvas.getByRole("region", { name: "Sample site types" });
    const gradient = canvas.getByText("Gradient text");
    await expect(main).toHaveAttribute("data-effect-allow-continuous", "1");
    await expect(getComputedStyle(gradient).animationDuration).not.toBe("0s");
    await userEvent.click(pause);
    await expect(main).toHaveAttribute("data-effect-allow-continuous", "0");
    await expect(getComputedStyle(gradient).animationName).toBe("none");
    await expect(marquee.querySelector("button")).not.toBeVisible();
    await expect(canvas.getByRole("button", { name: "Replay text" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("radio", { name: "expressive" }));
    await expect(main).toHaveAttribute("data-effect-intensity", "expressive");
    await waitFor(() =>
      expect(main.querySelector('[data-token="effect-motion-stagger"]')).toHaveTextContent("120ms"),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Play animations" }));
    await expect(main).toHaveAttribute("data-effect-allow-continuous", "1");
    await expect(marquee.querySelector("button")).toBeVisible();
    await expect(getComputedStyle(gradient).animationDuration).not.toBe("0s");
    await userEvent.click(canvas.getByRole("radio", { name: "balanced" }));
  },
};

export const Dark: Story = {
  render: (args) => (
    <ThemeScopeProvider className="rounded-xl bg-background p-lg text-foreground" mode="dark">
      <EffectsShowcase {...args} />
    </ThemeScopeProvider>
  ),
};

/** Override a few values on one surface while its sibling keeps the same preset. */
export const ScopedOverrides: Story = {
  play: async ({ canvas }) => {
    const preset = canvas.getByRole("region", { name: "Subtle" });
    const custom = canvas.getByRole("region", { name: "Custom" });
    const style = getComputedStyle(custom);
    await expect(getComputedStyle(preset).backdropFilter).toBe("blur(4px)");
    const typed = CSS.supports("opacity", "attr(data-effect-glow-opacity type(<percentage>))");
    await expect(style.backdropFilter).toBe(typed ? "blur(18px)" : "blur(4px)");
    await expect(style.boxShadow).toContain(typed ? "14px" : "8px");
    await expect(style.getPropertyValue("--effect-spring-damping").trim()).toBe(
      typed ? "19" : "28",
    );
    await expect(style.getPropertyValue("--effect-allow-parallax").trim()).toBe("0");
    await expect(getComputedStyle(preset).boxShadow).toContain("8px");
  },
  render: () => (
    <div className="grid gap-xl p-md" data-effect-intensity="subtle">
      <div className={grid}>
        <section aria-label="Subtle" className={card} data-elevation="glow" data-material="glass">
          <p className={label}>Subtle</p>
          <div className="h-20 rounded-lg" data-fill="gradient" />
        </section>
        <section
          aria-label="Custom"
          className={card}
          data-effect-allow-parallax="0"
          data-effect-glass-blur="18px"
          data-effect-glow-blur="14px"
          data-effect-glow-opacity="35%"
          data-effect-gradient-angle="90deg"
          data-effect-gradient-opacity="90%"
          data-effect-spring-damping="19"
          data-elevation="glow"
          data-material="glass"
        >
          <p className={label}>Custom</p>
          <div className="h-20 rounded-lg" data-fill="gradient" />
        </section>
      </div>
    </div>
  ),
};

export const NoEffects: Story = {
  args: { initialIntensity: "none" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Play animations" })).toBeDisabled();
    await expect(canvas.getByRole("main")).toHaveAttribute("data-effect-allow-continuous", "0");
  },
};

/** Motion turned off in appearance settings: moves jump and loops stop. */
export const MotionOff: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Play animations" })).toBeDisabled();
    const style = getComputedStyle(canvas.getByRole("main"));
    for (const token of [
      "allow-motion",
      "allow-pointer-effects",
      "allow-continuous",
      "duration-multiplier",
      "distance-multiplier",
    ]) {
      await expect(style.getPropertyValue(`--effect-${token}`).trim()).toBe("0");
    }
  },
  render: (args) => (
    <ThemeScopeProvider appearance={{ animation: "none", transition: "none" }}>
      <EffectsShowcase {...args} />
    </ThemeScopeProvider>
  ),
};
