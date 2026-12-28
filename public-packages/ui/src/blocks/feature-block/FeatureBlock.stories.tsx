import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ThemeScopeProvider } from "../../theme/providers/theme-scope";
import { FeatureBlock } from "./FeatureBlock";
import { FeatureVisual } from "./FeatureVisual";

const meta = {
  args: {
    accent: "Everything in reach.",
    cards: [
      {
        brief: "Arrange sections and publish when ready.",
        details: "Every page starts as a private draft.",
        id: "editor",
        label: "Editor",
        link: { href: "#editor", label: "View editor" },
        title: "Build a site",
        visual: <FeatureVisual kind="editor" sections={["Hero", "Work", "About", "Contact"]} />,
      },
      {
        brief: "One profile, two formats.",
        details: "Download the same story as a CV.",
        id: "cv",
        label: "Portfolio",
        title: "Keep a CV",
        visual: <FeatureVisual kind="document" label="CV" />,
      },
      {
        brief: "Pick a mood.",
        details: "Themes follow light and dark.",
        id: "themes",
        label: "Themes",
        title: "Make it yours",
        visual: <FeatureVisual kind="themes" themes={["studio", "paper", "graphite", "bloom"]} />,
      },
      {
        brief: "Start from a block.",
        details: "Mix and match them.",
        id: "sections",
        label: "Sections",
        title: "Add sections",
        visual: <FeatureVisual items={["Blog", "Shop", "Menu"]} kind="chips" />,
      },
      {
        brief: "See the day.",
        details: "Classes and meals together.",
        id: "plans",
        label: "Plans",
        title: "Plan your week",
        visual: <FeatureVisual items={["09:00 Strength", "12:30 Lunch"]} kind="agenda" />,
      },
      {
        brief: "Your own address.",
        details: "Private until you publish.",
        id: "address",
        label: "Publish",
        title: "Share a link",
        visual: <FeatureVisual base="example.com/" kind="address" label="Draft" path="mira" />,
      },
    ],
    eyebrow: "ONE WORKSPACE",
    headingId: "features",
    title: "Your studio.",
  },
  component: FeatureBlock,
  parameters: { layout: "fullscreen" },
  tags: ["autodocs"],
  title: "UI/Blocks/Feature Block",
} satisfies Meta<typeof FeatureBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const [toggle] = canvas.getAllByRole("button", { name: /details for/ });
    if (!toggle) throw new Error("Missing feature disclosure");
    const card = toggle.closest('[data-slot="reveal-card"]');
    await expect(card).not.toHaveAttribute("data-border-effect");
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(card).not.toHaveAttribute("data-border-effect");
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="grid gap-xl">
      <FeatureBlock {...args} />
      <FeatureBlock cards={args.cards.slice(0, 1)} />
    </div>
  ),
};

export const ScopeMotion: Story = {
  play: async ({ canvasElement }) => {
    const active = canvasElement.querySelector(".feature-block-card");
    const quiet = canvasElement.querySelector('[data-animation="none"] .feature-block-card');
    if (!active || !quiet) throw new Error("Missing animated block");
    await expect(getComputedStyle(quiet).animationName).toBe("none");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scrollTimelineSupported = CSS.supports("animation-timeline", "view()");
    await expect(getComputedStyle(active).animationName).toBe(
      reduced || !scrollTimelineSupported ? "none" : "feature-block-enter",
    );
  },
  render: (args) => (
    <div>
      <FeatureBlock {...args} />
      <ThemeScopeProvider appearance={{ animation: "none" }}>
        <ThemeScopeProvider appearance={{ animation: "smooth" }}>
          <FeatureBlock {...args} headingId="quiet-heading" title={meta.args.title} />
        </ThemeScopeProvider>
      </ThemeScopeProvider>
    </div>
  ),
};
