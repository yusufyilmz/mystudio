import { useId, useMemo, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { VariantGallery } from "../../__mocks__/VariantGallery";
import { Navigator } from "./Navigator";
import { NavigatorItem } from "./NavigatorItem";

const navigatorStory = {
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Navigator>;

const meta = {
  component: Navigator,
  subcomponents: { NavigatorItem },
  title: "UI/Effects/Navigator",
} satisfies Meta<typeof Navigator>;

export default meta;

export const Automatic: StoryObj<typeof navigatorStory & { component: typeof Navigator }> = {
  ...navigatorStory,
  play: async ({ args, canvas, userEvent }) => {
    const links = await canvas.findAllByRole("link");
    const width = (index: number) =>
      links[index]?.querySelector(".navigator-marker")?.getBoundingClientRect().width ?? 0;
    const rail = canvas.getByRole("navigation").getBoundingClientRect();
    const left = args.position === "left";
    await expect(rail.left < window.innerWidth / 2).toBe(left);
    await userEvent.tab();
    await expect(links[0]).toHaveFocus();
    await expect(canvas.getByText("Introduction", { selector: "strong" })).toBeVisible();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect(links[3]).toHaveFocus();
    await waitFor(async () => {
      await expect(width(3)).toBeGreaterThan(width(2));
      await expect(width(2)).toBeGreaterThan(width(1));
      await expect(canvas.getByText("Introduction", { selector: "strong" })).not.toBeVisible();
      await expect(canvas.getByText("Process", { selector: "strong" })).toBeVisible();
    });
    const preview = canvas.getByText("Process", { selector: "strong" }).getBoundingClientRect();
    await expect(left ? preview.left >= rail.right : preview.right <= rail.left).toBe(true);
    await expect(links[0]).toHaveAttribute("aria-current", "location");
  },
  render: (args) => (
    <main>
      {["Introduction", "Work", "Experience", "Process", "Writing", "About", "Contact"].map(
        (title) => (
          <section key={title} style={{ minHeight: "80vh", padding: 60 }}>
            <h2>{title}</h2>
            <p>Explore this section from the page rail.</p>
          </section>
        ),
      )}
      <Navigator {...args} />
    </main>
  ),
};

export const Left: StoryObj<typeof meta> = {
  ...Automatic,
  args: { position: "left" },
};

export const ExistingAnchorFormat: StoryObj<
  typeof navigatorStory & { component: typeof Navigator }
> = {
  ...navigatorStory,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Go to Selected work" })).toHaveAttribute(
      "href",
      "#work",
    );
    await expect(canvas.getByRole("link", { name: "Go to Contact" })).toHaveAttribute(
      "href",
      "#page-section-2",
    );
  },
  render: () => (
    <main>
      <section className="min-h-[65vh] p-8" id="work">
        <h2>Selected work</h2>
      </section>
      <section className="min-h-[65vh] p-8">
        <h2>Contact</h2>
      </section>
      <Navigator getFallbackId={(index) => `page-section-${index}`} />
    </main>
  ),
};

export const ExplicitTargets: StoryObj<typeof navigatorStory & { component: typeof Navigator }> = {
  ...navigatorStory,
  render: () => (
    <main>
      <section className="min-h-[65vh] p-8" id="work">
        <h2>Selected work</h2>
      </section>
      <section className="min-h-[65vh] p-8" id="contact">
        <h2>Contact</h2>
      </section>
      <Navigator
        items={[
          { description: "Recent design and code projects", id: "work", title: "Selected work" },
          { description: "How to get in touch", id: "contact", title: "Contact" },
        ]}
      />
    </main>
  ),
};

export const SingleSection: StoryObj<typeof navigatorStory & { component: typeof Navigator }> = {
  ...navigatorStory,
  render: () => (
    <main>
      <section id="introduction">
        <h2>Introduction</h2>
      </section>
      <Navigator items={[{ id: "introduction", title: "Introduction" }]} />
    </main>
  ),
};

/** Any page structure: here chapters of an article, with the host's own wording. */
export const CustomSelector: StoryObj<typeof navigatorStory & { component: typeof Navigator }> = {
  ...navigatorStory,
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("navigation", { name: "Chapters" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Read The harbour" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  },
  render: () => (
    <article>
      {["The harbour", "The crossing", "The island"].map((title) => (
        <div className="min-h-[65vh] p-8" data-chapter key={title}>
          <h3 className="font-semibold">{title}</h3>
          <p>A chapter found by its own selector.</p>
        </div>
      ))}
      <Navigator
        getItemLabel={(entry) => `Read ${entry.title}`}
        headingSelector="h3"
        label="Chapters"
        selector="article [data-chapter]"
      />
    </article>
  ),
};

type NavigatorStory = StoryObj<typeof navigatorStory & { component: typeof Navigator }>;

function NavigatorExample() {
  const [mode, setMode] = useState("automatic");
  const prefix = useId();
  const sections = useMemo(
    () => [
      {
        description: "An overview of the portfolio.",
        id: `${prefix}-intro`,
        title: "Introduction",
      },
      {
        description: "Recent design and code projects.",
        id: `${prefix}-work`,
        title: "Selected work",
      },
      { description: "How to get in touch.", id: `${prefix}-contact`, title: "Contact" },
    ],
    [prefix],
  );

  return (
    <>
      <label className="flex items-center gap-s text-sm">
        Section source
        <select
          className="rounded-md border border-border bg-background px-2 py-1 text-foreground"
          onChange={(event) => setMode(event.target.value)}
          value={mode}
        >
          <option value="automatic">Automatic discovery</option>
          <option value="explicit">Explicit targets</option>
          <option value="single">Single section</option>
        </select>
      </label>
      <main className="pt-md">
        {sections.slice(0, mode === "single" ? 1 : sections.length).map((section) => (
          <section
            className="min-h-[65vh] border-t border-border py-md pr-12"
            id={section.id}
            key={section.id}
          >
            <h2 className="font-semibold">{section.title}</h2>
            <p>{section.description}</p>
          </section>
        ))}
        <Navigator
          items={
            mode === "automatic" ? undefined : mode === "single" ? sections.slice(0, 1) : sections
          }
        />
      </main>
    </>
  );
}

export const AllVariants: NavigatorStory = {
  ...navigatorStory,
  parameters: { ...navigatorStory.parameters, layout: "padded" },
  render: () => (
    <VariantGallery
      variants={[["Page section navigation", <NavigatorExample key="page-section-navigation" />]]}
      wide
    />
  ),
};

const navigatorItemStory = {
  args: { children: "Projects", href: "#projects" },
  decorators: [
    (Story) => (
      <ul>
        <Story />
      </ul>
    ),
  ],
  parameters: { layout: "centered" },
  render: (args) => <NavigatorItem {...args} />,
} satisfies Meta<typeof NavigatorItem>;

type NavigatorItemStory = StoryObj<typeof navigatorItemStory & { component: typeof NavigatorItem }>;

export const NavigatorItemDefault: NavigatorItemStory = {
  ...navigatorItemStory,
};

export const NavigatorItemActive: NavigatorItemStory = {
  ...navigatorItemStory,
  args: { ...navigatorItemStory.args, state: "active" },
};

export const NavigatorItemPreview: NavigatorItemStory = {
  ...navigatorItemStory,
  args: { ...navigatorItemStory.args, state: "preview" },
};

export const NavigatorItemFocus: NavigatorItemStory = {
  ...navigatorItemStory,
  args: { ...navigatorItemStory.args, state: "focus" },
};
