import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { GroupedVariantGallery } from "../../__mocks__/VariantGallery";
import { Button } from "../../actions/button";
import { research } from "../../section/SectionViews.fixtures";
import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { SectionHeading } from "./SectionHeading";
import { TypographyAppearances, TypographyEntrances } from "./TypographyReview.fixtures";

const exampleTitle = "Projects that made things clearer";

const meta = {
  args: {
    description: "Fictional case studies in research, identity and publishing.",
    eyebrow: "SELECTED WORK",
    id: "selected-work",
    level: 2,
    title: exampleTitle,
  },
  component: SectionHeading,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Typography/Section Heading",
} satisfies Meta<typeof SectionHeading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sticky: Story = {
  args: {
    description: "How local readers use the catalogue to reserve books.",
    eyebrow: "Case study",
    sticky: true,
    title: research.label,
  },
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("region").parentElement;
    if (!viewport) throw new Error("Missing scroll container");
    const title = canvas.getByRole("heading", { level: 2 });
    const top = title.getBoundingClientRect().top;
    viewport.scrollTop = 100;
    await expect(viewport.scrollTop).toBeGreaterThan(0);
    const movement = top - title.getBoundingClientRect().top;
    await expect(movement).toBeCloseTo(
      matchMedia("(min-width: 48rem)").matches ? 0 : viewport.scrollTop,
    );
    viewport.scrollTop = 0;
  },
  render: (args) => (
    <div className="mx-auto h-96 max-w-5xl overflow-y-auto rounded-xl border border-border p-md [--section-sticky-top:var(--spacing-md)]">
      <section aria-labelledby={args.id} className="grid gap-xl md:grid-cols-2">
        <SectionHeading {...args} />
        <ol className="grid gap-md">
          {research.items.map(({ content, id, title }) => (
            <li className="grid min-h-44 content-center gap-s rounded-xl bg-card p-lg" key={id}>
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="text-muted-foreground">{content}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  ),
};

export const InlineContent: Story = {
  args: {
    description: (
      <>
        Projects from <em>this year</em>.
      </>
    ),
    eyebrow: <span>Selected work</span>,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("this year")).toBeVisible();
  },
};
export const Small: Story = { args: { size: "sm" } };
export const Medium: Story = { args: { size: "md" } };
export const Large: Story = { args: { size: "lg" } };
export const Turkish: Story = {
  args: {
    description: "Araştırma, kimlik ve yayıncılık üzerine örnek projeler.",
    size: "lg",
    title: "Farklı fikirler. Farklı dünyalar.",
  },
};

const statExample = {
  accent: "Make it your own.",
  description: "A closer look at the work, decisions, and outcomes.",
  eyebrow: "Selected work",
  stat: {
    caption: "Select · Arrange · Make it yours",
    description: "A place for every part of your story.",
    label: "section types",
    value: "42",
  },
  title: "Projects and case studies",
};

const sizes = ["sm", "md", "lg"] as const;

export const StandaloneVariants: Story = {
  name: "Sizes",
  play: async ({ canvas }) => {
    const headings = canvas.getAllByRole("heading");
    await expect(headings.map((heading) => heading.dataset.headingSize)).toEqual(sizes);
    let previousSize = 0;
    for (const heading of headings) {
      const size = Number.parseFloat(getComputedStyle(heading).fontSize);
      await expect(size).toBeGreaterThan(previousSize);
      previousSize = size;
    }
  },
  render: (args) => (
    <div className="grid w-full gap-xl">
      {sizes.map((size) => (
        <SectionHeading {...args} id={size} key={size} size={size} />
      ))}
    </div>
  ),
};

export const ResponsiveCompositions: Story = {
  parameters: { chromatic: { viewports: [390, 1440] } },
  play: async ({ canvas }) => {
    for (const name of ["Phone 343 px", "Desktop 1000 px", "Wide 1200 px"]) {
      const group = within(canvas.getByRole("region", { name }));
      await expect(group.getAllByRole("heading", { level: 3 })).toHaveLength(sizes.length);
    }
  },
  render: (args) => (
    <main className="grid gap-2xl">
      <header className="grid gap-s">
        <h1 className="text-2xl font-semibold">Responsive compositions</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          Compare the three sizes at three content widths. Samples shrink to fit the current
          viewport.
        </p>
        <nav aria-label="Sample widths" className="flex flex-wrap gap-md text-sm">
          <a className="underline" href="#heading-width-343">
            Phone
          </a>
          <a className="underline" href="#heading-width-1000">
            Desktop
          </a>
          <a className="underline" href="#heading-width-1200">
            Wide
          </a>
        </nav>
      </header>
      {(
        [
          [343, "Phone"],
          [1000, "Desktop"],
          [1200, "Wide"],
        ] as const
      ).map(([width, label]) => (
        <section
          aria-labelledby={`heading-width-${width}`}
          className="grid min-w-0 gap-md"
          key={width}
        >
          <h2 className="border-b pb-sm text-lg font-semibold" id={`heading-width-${width}`}>
            {label} <span className="ml-s font-mono text-sm text-muted-foreground">{width} px</span>
          </h2>
          <div
            className="grid w-full min-w-0 gap-md"
            style={{ maxWidth: `calc(${width}px + 2 * var(--spacing-md))` }}
          >
            {sizes.map((size) => (
              <div className="min-w-0 rounded-lg bg-card ring-1 ring-border" key={size}>
                <p className="border-b px-md py-s font-mono text-xs text-muted-foreground">
                  {size}
                </p>
                <div className="px-md py-lg">
                  <SectionHeading
                    {...args}
                    id={`${size}-${width}`}
                    layout="responsive"
                    level={3}
                    size={size}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  ),
};

const stepsStat = {
  caption: "SELECT · ARRANGE · MAKE IT YOURS",
  description: "A place for every part of your story.",
  label: "section types",
  value: "48",
};
const storyHeading = {
  accent: "More ways to tell it.",
  description:
    "Choose from 48 section types. Mix galleries, timelines, services, FAQs, video and more. Reorder them, choose their layout or add a section of your own.",
  eyebrow: "BUILD IT YOUR WAY",
  size: "lg",
  stat: stepsStat,
  title: "Your story.",
} as const;
const workDescription = "A closer look at the work, decisions, and outcomes.";

const examples = [
  {
    accent: "Make it your own.",
    description: "Choose from ready-to-use sections and make every part of your website yours.",
    eyebrow: "BUILD YOUR WAY",
    label: "Large with accent · Wide",
    size: "lg",
    title: "Start with a section.",
    width: 600,
  },
  {
    description: workDescription,
    eyebrow: "PROJECTS",
    label: "Medium · Wide",
    size: "md",
    title: "Selected work",
    width: 780,
  },
  {
    accent: "Different worlds.",
    description: "Find a starting point for your own website.",
    eyebrow: "EXPLORE",
    label: "Accent · Wide",
    size: "md",
    title: "Different ideas.",
    width: 780,
  },
  {
    description: workDescription,
    eyebrow: "PORTFOLIO",
    label: "Large · Wide",
    size: "lg",
    title: "Projects and case studies",
    width: 780,
  },
  { ...storyHeading, label: "Statistic · Mobile", width: 343 },
  { ...storyHeading, label: "Statistic · Desktop", width: 1000 },
  { ...storyHeading, label: "Statistic · Wide", width: 1200 },
] as const;

/** The examples drawn in Figma, at the widths used there. */
export const Examples: Story = {
  render: () => (
    <div className="grid gap-3xl">
      {examples.map(({ label, width, ...heading }, index) => (
        <section
          aria-label={label}
          className="grid w-full gap-md"
          key={label}
          style={{ maxWidth: width }}
        >
          <p className="text-sm text-muted-foreground">{label}</p>
          <SectionHeading {...heading} id={`example-${index}`} layout="responsive" level={2} />
        </section>
      ))}
    </div>
  ),
};

export const ActionLayouts: Story = {
  args: {
    actions: (
      <>
        <Button variant="outline">Filter</Button>
        <Button>View all</Button>
      </>
    ),
  },
  parameters: { chromatic: { viewports: [343, 1200] } },
  play: async ({ canvas }) => {
    for (const layout of ["stacked", "inline", "compact"]) {
      const group = within(canvas.getByRole("region", { name: layout }));
      await expect(group.getByRole("button", { name: "Filter" })).toBeVisible();
      await expect(group.getByRole("button", { name: "View all" })).toBeVisible();
    }
  },
  render: (args) => (
    <div className="grid w-full max-w-5xl gap-xl">
      {(["stacked", "inline", "compact"] as const).map((layout) => (
        <section aria-label={layout} className="grid min-w-0 gap-sm" key={layout}>
          <span className="text-sm text-muted-foreground">{layout}</span>
          <SectionHeading {...args} actionLayout={layout} id={layout} />
        </section>
      ))}
    </div>
  ),
};

export const MobileActions: Story = {
  render: (args) => (
    <div className="grid w-full max-w-[343px] gap-xl">
      {sizes.map((size) => (
        <SectionHeading
          {...args}
          actions={
            <>
              <a href="#studio">Open Studio</a>
              <a href="#examples">Explore examples</a>
            </>
          }
          id={size}
          key={size}
          layout="responsive"
          size={size}
        />
      ))}
    </div>
  ),
};

export const TypographyReview: Story = {
  parameters: { chromatic: { viewports: [390, 1440] } },
  play: async ({ canvas }) => {
    for (const mode of ["Light", "Dark"]) {
      const panel = within(canvas.getByRole("region", { name: `${mode} · Static appearance` }));
      await expect(panel.getByRole("heading", { name: /My projects/ })).toBeVisible();
      await expect(
        panel.getAllByRole("heading", { name: /Projects and case studies/ }),
      ).toHaveLength(3);
      await expect(panel.getByRole("button", { name: "Open your studio" })).toBeVisible();
      await expect(panel.getByRole("button", { name: "Explore examples" })).toBeVisible();
      await expect(panel.getByText("A considered approach")).toBeVisible();
    }
  },
  render: () => <TypographyAppearances />,
};

export const TextEntrances: Story = {
  play: async ({ canvas, userEvent }) => {
    const titles = () => canvas.getAllByRole("heading", { name: "Projects and case studies" });
    await expect(titles()).toHaveLength(5);
    for (const title of titles()) await expect(title).toBeVisible();

    const replay = canvas.getByRole("button", { name: "Replay entrances" });
    if (replay.matches(":disabled")) return;
    await userEvent.click(replay);
    await expect(
      within(canvas.getByRole("region", { name: "Static / reduced motion" })).getByRole("heading", {
        level: 3,
      }),
    ).toBeVisible();
    await expect(titles()).toHaveLength(5);
  },
  render: () => <TypographyEntrances />,
};

export const TextEntrancesReducedMotion: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Replay entrances" })).toBeDisabled();
    const titles = canvas.getAllByRole("heading", { name: "Projects and case studies" });
    await expect(titles).toHaveLength(5);
    for (const title of titles) await expect(title).toBeVisible();
  },
  render: () => (
    <ThemeScopeProvider appearance={{ transition: "none" }}>
      <TypographyEntrances />
    </ThemeScopeProvider>
  ),
};

export const WithAccent: Story = {
  args: { accent: "Make it your own." },
};
export const WithStat: Story = {
  args: { ...statExample, layout: "responsive", size: "lg" },
};
export const Split: Story = {
  args: { accent: "without the guesswork.", layout: "split", size: "lg" },
};
export const WithoutEyebrow: Story = { args: { eyebrow: undefined } };
export const WithoutDescription: Story = { args: { description: undefined } };
export const LevelOne: Story = { args: { level: 1 } };
export const LevelThree: Story = { args: { level: 3 } };

/** Figma `textEffect`: the accent line, or the whole title without one. */
export const GradientText: Story = {
  args: { accent: "that move", textEffect: "gradient", title: "Ideas" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("that move")).toHaveAttribute("data-text-effect", "gradient");
  },
};

/** Figma `textEffect`: a highlight crosses the heading colour, then rests. */
export const GlintText: Story = {
  args: { accent: "that move", textEffect: "glint", title: "Ideas" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("that move")).toHaveAttribute("data-text-effect", "glint");
  },
};

export const AllVariants: Story = {
  render: (args) => (
    <GroupedVariantGallery
      groups={[
        [
          "Sizes",
          sizes.map((size) => [
            size,
            <SectionHeading {...args} id={size} key={size} level={3} size={size} />,
          ]),
        ],
        [
          "Layout and content",
          [
            [
              "Accent",
              <SectionHeading {...args} {...WithAccent.args} id="accent" key="accent" level={3} />,
            ],
            [
              "Statistic",
              <SectionHeading {...args} {...WithStat.args} id="stat" key="stat" level={3} />,
            ],
            [
              "Split",
              <SectionHeading {...args} {...Split.args} id="split" key="split" level={3} />,
            ],
          ],
        ],
        [
          "Content and text treatments",
          [
            [
              "Without eyebrow",
              <SectionHeading
                {...args}
                {...WithoutEyebrow.args}
                id="without-eyebrow"
                key="without-eyebrow"
                level={3}
              />,
            ],
            [
              "Without description",
              <SectionHeading
                {...args}
                {...WithoutDescription.args}
                id="without-description"
                key="without-description"
                level={3}
              />,
            ],
            [
              "Gradient text",
              <SectionHeading
                {...args}
                {...GradientText.args}
                id="gradient-text"
                key="gradient-text"
                level={3}
              />,
            ],
            [
              "Glint text",
              <SectionHeading
                {...args}
                {...GlintText.args}
                id="glint-text"
                key="glint-text"
                level={3}
              />,
            ],
          ],
        ],
      ]}
      wide
    />
  ),
};
