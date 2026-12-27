import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import { ScrollDemo } from "../../__mocks__/Scroll.fixtures";
import { StoryGallery } from "../../__mocks__/StoryGallery";
import { ScrollMotion } from "./ScrollMotion";

const panel = "rounded-xl border border-border bg-card p-xl text-card-foreground shadow-md";

const meta = {
  args: {
    children: (
      <h2 className="rounded-xl bg-primary p-xl text-2xl text-primary-foreground">Field notes</h2>
    ),
    variant: "reveal",
  },
  component: ScrollMotion,
  id: "ui-effects-scroll-scroll-motion",
  parameters: { layout: "padded" },
  tags: ["autodocs"],
  title: "UI/Effects/Scroll/Scroll Motion",
} satisfies Meta<typeof ScrollMotion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sweep: Story = { args: { variant: "sweep" } };
export const Still: Story = { args: { variant: false } };

export const Staggered: Story = {
  args: {
    children: ["Research", "Design", "Delivery"].map((step) => (
      <div className={panel} key={step}>
        {step}
      </div>
    )),
    className: "grid gap-md",
    variant: "staggered",
  },
  play: async ({ canvas }) => {
    const last = canvas.getByText("Delivery").parentElement;
    await expect(last).toHaveAttribute("data-reveal", "rise");
    await expect(last?.style.getPropertyValue("--stagger-index")).toBe("2");
  },
};

export const StaggeredSweep: Story = {
  args: { ...Staggered.args, variant: ["staggered", "sweep"] },
};

/** Items below the fold wait until they are scrolled to. */
export const InAScrollingBox: Story = {
  args: { variant: "sweep" },
  render: (args) => (
    <ScrollDemo>
      <div className="grid gap-xl p-xl">
        {["Research", "Design", "Build", "Test", "Ship", "Learn"].map((step) => (
          <ScrollMotion {...args} key={step}>
            <div className={`${panel} h-32`}>{step}</div>
          </ScrollMotion>
        ))}
      </div>
    </ScrollDemo>
  ),
};

const inBox: Story["render"] = (args) => (
  <ScrollDemo>
    <div className="grid h-[28rem] place-items-center text-muted-foreground">
      Scroll down to the notes
    </div>
    <ScrollMotion {...args} className="mx-lg" data-testid="notes" />
    <div className="grid h-[32rem] place-items-center">End of the journal</div>
  </ScrollDemo>
);

export const Parallax: Story = { args: { variant: "parallax" }, render: inBox };

export const Combined: Story = {
  args: { variant: ["sweep", "parallax"] },
  play: async ({ canvas }) => {
    const box = canvas.getByRole("region", { name: "Scrolling demo" });
    const notes = canvas.getByTestId("notes");
    await waitFor(() => expect(notes).toHaveAttribute("data-seen", "false"));
    box.scrollTop = 300;
    await waitFor(() => expect(notes).not.toHaveAttribute("data-seen"));
    box.scrollTop = 500;
    await waitFor(() =>
      expect(Number(notes.style.getPropertyValue("--scroll-top"))).toBeGreaterThan(0),
    );
    box.scrollTop = 300;
    await waitFor(() => expect(notes.style.getPropertyValue("--scroll-top")).toBe("0"));
  },
  render: inBox,
};

export const AllVariants: Story = {
  render: () => (
    <StoryGallery
      stories={{
        Combined,
        Default,
        default: meta,
        Parallax,
        Staggered,
        StaggeredSweep,
        Still,
        Sweep,
      }}
    />
  ),
};
